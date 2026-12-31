import Graph from 'graphology'
import Sigma from 'sigma'
import cytoscape from 'cytoscape'

const frame = () => new Promise(requestAnimationFrame)
const round = n => Number(n.toFixed(2))

window.measure = async (renderer, count) => {
  const container = document.getElementById('field')
  let seed = 20261229
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  const points = Array.from({ length: count }, () => [40 + random() * 720, 40 + random() * 720])
  points[0] = [40, 40]
  points[1] = [760, 760]
  const pairs = points.slice(1).map((_, i) => [Math.floor(random() * (i + 1)), i + 1])
  const start = performance.now()
  let project, pan
  let gpu
  if (renderer === 'Canvas') {
    const canvas = container.appendChild(document.createElement('canvas'))
    canvas.width = canvas.height = 800
    const ctx = canvas.getContext('2d')
    project = ([x,y]) => ctx.getTransform().transformPoint({x,y})
    pan = offset => {
      ctx.setTransform(1, 0, 0, 1, offset, 0)
      ctx.clearRect(-offset, 0, 800, 800)
      ctx.strokeStyle = '#aaa'
      ctx.beginPath()
      for (const [from, to] of pairs) {
        ctx.moveTo(...points[from])
        ctx.lineTo(...points[to])
      }
      ctx.stroke()
      ctx.beginPath()
      for (const [x, y] of points) {
        ctx.moveTo(x + 2, y)
        ctx.arc(x, y, 2, 0, Math.PI * 2)
      }
      ctx.fill()
    }
  } else if (renderer === 'Cytoscape') {
    const cy = cytoscape({
      container,
      layout: { name: 'preset', fit: false },
      style: [
        {selector:'node', style:{width:4,height:4,'background-color':'black'}},
        {selector:'edge', style:{width:1,'line-color':'#aaa','curve-style':'straight'}}
      ],
      elements: {
        nodes: points.map(([x, y], id) => ({data:{id:String(id)},position:{x,y}})),
        edges: pairs.map(([a,b]) => ({data:{source:String(a),target:String(b)}}))
      }
    })
    project = (_,id) => cy.getElementById(String(id)).renderedPosition()
    pan = x => cy.pan({ x, y: 0 })
  } else {
    const graph = new Graph()
    points.forEach(([x,y],id) => graph.addNode(String(id), {x:x-400,y:400-y,size:2,color:'#000'}))
    for (const [a,b] of pairs) graph.addEdge(String(a),String(b),{size:1,color:'#aaa'})
    const sigma = new Sigma(graph,container,{settings:{autoRescale:false,renderLabels:false}})
    project = (_,id) => sigma.graphToViewport(graph.getNodeAttributes(String(id)))
    pan = x => sigma.getCamera().setState({x:0.5-x/800})
    for (const canvas of container.querySelectorAll('canvas')) {
      const gl = canvas.getContext('webgl2')
      const ext = gl?.getExtension('WEBGL_debug_renderer_info')
      if (ext) gpu = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
    }
  }
  window.panCheck = async x => {
    pan(x)
    for (let i=0; i<5; i++) await frame()
    let maxError = 0
    points.forEach(([a,b],i)=>{
      const p=project(points[i],i)
      maxError=Math.max(maxError,Math.abs(p.x-a-x),Math.abs(p.y-b))
    })
    return maxError
  }
  pan(0)
  await frame()
  await frame()
  const initMs = performance.now() - start
  const stamps = []
  for (let i=0;i<=40;i++) {
    pan(25*Math.sin(i*Math.PI/20))
    stamps.push(await frame())
  }
  const intervals = stamps.slice(6).map((t,i)=>t-stamps[i+5])
  return {
    stamps, gpu, edges:pairs.length, initMs:round(initMs),
    fps:round(35000/(stamps[40]-stamps[5])),
    frameIntervalsMs:intervals.map(round),
    p95Ms:round(intervals.sort((a,b)=>a-b)[33])
  }
}

