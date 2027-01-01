// Exclusive subtree writers. Identity follows the element, even for detached
// actors reused by the purple-sprout ceremony and the hanging crow.
const SvgParts = (() => {
  const markup = new WeakMap();
  function put(el, value) {
    if (markup.get(el) === value) return;
    el.innerHTML = value;
    markup.set(el, value);
  }
  function attr(el, name, value) {
    if (el.getAttribute(name) !== String(value)) el.setAttribute(name, value);
  }
  // Only our generated, attribute-only SVG fragments. Keep the nodes (and
  // their gradients, masks and <use> references) when only pose data changes.
  const trees = new WeakMap();
  function sync(el, html) {
    if (!html || /[&']|<[^a-zA-Z/]|>[^<]/.test(html)) {
      trees.delete(el);
      el.innerHTML = html;
      return;
    }
    let index=-1;
    const values=[];
    const shape=html.replace(/<[a-zA-Z][\w-]*| (transform|opacity|d|cx|cy|r|x|y|href|style|fill|stroke|fill-opacity|stroke-opacity)="([^"<>]*)"/g,
      (token,name,value)=>{
        if (!name) { index++; return token; }
        values.push(index,name,value);
        return ' '+name+'=""';
      });
    const tree=trees.get(el);
    if (tree && tree.shape===shape) {
      for(let i=0;i<values.length;i+=3)attr(tree.nodes[values[i]],values[i+1],values[i+2]);
      return;
    }
    el.innerHTML=html;
    const nodes=el.querySelectorAll('*');
    if (nodes.length===index+1) trees.set(el,{shape,nodes});
    else trees.delete(el);
  }
  return {put,attr,sync};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = SvgParts;
