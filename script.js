// UI Elements
const btnEdit = document.getElementById('btn-edit');
const btnClose = document.getElementById('btn-close-editor');
const modal = document.getElementById('editor-modal');
const markdownInput = document.getElementById('markdown-input');
const btnRecenter = document.getElementById('btn-recenter');

// Base comic branch colors
const branchColors = [
    '#c2b5fc', // Light purple
    '#b5dafc', // Light blue
    '#fcb5b5', // Light red
    '#b5fcc2', // Light green
    '#fceab5', // Light yellow
];

// Events
btnEdit.addEventListener('click', () => modal.classList.remove('hidden'));
btnClose.addEventListener('click', () => modal.classList.add('hidden'));

// Close modal on click outside
modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
});

// Markdown to D3 Hierarchy Parser
function parseMarkdownToTree(markdownLineArray) {
    let root = { name: "Root", body: "", children: [] };

    // Find heading
    const lines = markdownLineArray.map(l => l.trimRight()).filter(l => l.trim().length > 0);
    let headingMatch = lines.find(l => l.startsWith('# '));
    if (headingMatch) {
        root.name = headingMatch.substring(2).trim();
    }

    const stack = [];
    stack.push({ level: -1, node: root });

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.startsWith('#')) continue;

        // Count leading spaces
        const match = line.match(/^(\s*)-\s+(.*)$/);
        if (match) {
            const spaces = match[1].length;
            const content = match[2];
            const level = Math.floor(spaces / 2);

            // Look ahead for body text (lines without dashes at the same or deeper indent)
            let bodyText = "";
            let j = i + 1;
            while (j < lines.length && !lines[j].match(/^(\s*)-/)) {
                if (lines[j].trim().length > 0 && !lines[j].startsWith('#')) {
                    bodyText += lines[j].trim() + " ";
                }
                j++;
            }

            const newNode = { name: content, body: bodyText.trim(), children: [] };

            // Find parent
            while (stack.length > 0 && stack[stack.length - 1].level >= level) {
                stack.pop();
            }

            const parent = stack[stack.length - 1].node;
            parent.children.push(newNode);
            stack.push({ level, node: newNode });
        }
    }

    function cleanEmptyChildren(node) {
        if (node.children && node.children.length === 0) {
            delete node.children;
        } else if (node.children) {
            node.children.forEach(cleanEmptyChildren);
        }
    }
    cleanEmptyChildren(root);

    return root;
}


// D3.js Setup
const svgEle = d3.select("#mindmap-svg");
const container = document.getElementById('mindmap-container');

let width = container.clientWidth;
let height = container.clientHeight;

// Create a zoom behavior
const zoom = d3.zoom()
    .scaleExtent([0.1, 3])
    .on("zoom", (event) => {
        g.attr("transform", event.transform);
    });

svgEle.call(zoom);

// Define Arrowhead Marker
svgEle.append("defs").append("marker")
    .attr("id", "arrow")
    .attr("viewBox", "0 -5 10 10")
    .attr("refX", 8) // Adjust depending on distance to node
    .attr("refY", 0)
    .attr("markerWidth", 6)
    .attr("markerHeight", 6)
    .attr("orient", "auto")
    .append("path")
    .attr("d", "M0,-5L10,0L0,5")
    .attr("fill", "var(--node-border)");

let svg = svgEle.append("g");
let g = svg; // The group that handles semantic zoom

// Recenter
btnRecenter.addEventListener('click', () => {
    svgEle.transition().duration(750).call(zoom.transform, d3.zoomIdentity.translate(width / 2, height / 2).scale(1));
});

let rootD3;
let i = 0;
const duration = 750;

// Nodes use much more space now
const cardWidth = 260;
const cardHeight = 150;
// Hemos encontrado un punto medio de 150px para la verticalidad
const treeMap = d3.tree().nodeSize([380, 480]);

function renderMindmap(data) {
    g.selectAll("*").remove();

    rootD3 = d3.hierarchy(data, d => d.children);
    rootD3.x0 = height / 2;
    rootD3.y0 = 0;

    // Collapse a node by moving its children to _children recursively
    function collapseNodes(d) {
        if (d.children) {
            d._children = d.children;
            d._children.forEach(collapseNodes);
            d.children = null;
        }
    }

    if (rootD3.children) {
        const half = Math.ceil(rootD3.children.length / 2);
        rootD3.children.forEach((child, index) => {
            const isLeft = index >= half;
            const bColor = branchColors[index % branchColors.length];
            child.each(d => {
                d.isLeft = isLeft;
                d.branchColor = bColor;
            });
            // Collapse all branches by default below root
            collapseNodes(child);
        });
    }

    rootD3.branchColor = 'transparent';

    update(rootD3);

    svgEle.call(zoom.transform, d3.zoomIdentity.translate(width / 2, height / 2).scale(0.8));
}

function update(source) {
    let leftHalf = [];
    let rightHalf = [];

    if (rootD3.children) {
        rootD3.children.forEach(d => {
            if (d.isLeft) leftHalf.push(d);
            else rightHalf.push(d);
        });
    }

    let nodes = [rootD3];
    let links = [];

    if (rightHalf.length > 0) {
        rootD3.children = rightHalf;
        const rightTree = treeMap(rootD3);
        const rNodes = rightTree.descendants().slice(1);

        // En D3 treeMap horizontal, d.x es la coordenada VERTICAL
        // Buscamos cuál fue el centro (x) asignado al nodo padre (rootD3)
        // para este subárbol específico y se lo restamos a todos para que empiece en 0
        const rootX = rightTree.x;

        rNodes.forEach(d => {
            // Espaciado dinámico: de la raíz al nivel 1, distancia corta; del 1 al 2, mayor.
            d.y = 360 + (d.depth - 1) * 440;
            d.x = d.x - rootX;   // Alineación vertical forzada al cero central
        });
        nodes = nodes.concat(rNodes);
        links = links.concat(rNodes);
    }

    if (leftHalf.length > 0) {
        rootD3.children = leftHalf;
        const leftTree = treeMap(rootD3);
        const lNodes = leftTree.descendants().slice(1);

        const rootX = leftTree.x;

        lNodes.forEach(d => {
            // Invertimos la profundidad para que vaya hacia la izquierda, usando la misma lógica simétrica
            d.y = -(360 + (d.depth - 1) * 440);
            d.x = d.x - rootX; // Alineación vertical forzada al cero central
        });
        nodes = nodes.concat(lNodes);
        links = links.concat(lNodes);
    }

    if (leftHalf.length === 0 && rightHalf.length === 0) {
        rootD3.children = null;
    } else {
        rootD3.children = rightHalf.concat(leftHalf);
    }

    // Asegurarse de que el origen central del mapa físico SIEMPRE se quede en el exacto (0, 0)
    rootD3.y = 0;
    rootD3.x = 0;

    // ----------- NODES -----------
    const node = g.selectAll('g.node')
        .data(nodes, d => d.id || (d.id = ++i));

    const nodeEnter = node.enter().append('g')
        .attr('class', 'node')
        .attr('transform', d => `translate(${source.y0},${source.x0})`)
        .on('click', click);

    // Instead of circles and text, we use foreignObject to render HTML
    const fo = nodeEnter.append('foreignObject')
        .attr('class', 'node-foreign')
        .attr('width', d => d.depth === 0 ? 180 : cardWidth + 20) // ancho reducido para caja central
        .attr('height', d => d.depth === 0 ? 80 : 800) // caja central menos alta
        .attr('x', d => {
            if (d.depth === 0) return -90; // centro para caja invisible de 180px
            return d.isLeft ? -cardWidth - 20 : 20;
        })
        .attr('y', d => d.depth === 0 ? -40 : -cardHeight / 2) // Ajuste fino al centro
        .style('opacity', 1e-6);

    fo.append('xhtml:div')
        .attr('class', 'comic-card-container')
        .html(d => {
            if (d.depth === 0) {
                // Root just needs big text in its box
                return `<div class="root-card">${d.data.name}</div>`;
            }

            // Regular Node
            const colorAttr = `style="--header-color: ${d.branchColor};"`;

            // Add a visual indicator if it has children or hidden children
            let indicatorHtml = '';
            if (d._children && d._children.length > 0) {
                // Has hidden children
                indicatorHtml = `<span class="expand-indicator" style="background: white; border-radius: 50%; padding: 0px 6px; font-weight: bold; border: 2px solid #111; font-size: 14px; position: absolute; right: -8px; top: -8px; box-shadow: 1px 1px 0px #000;">+</span>`;
            } else if (d.children && d.children.length > 0) {
                // Has visible children
                indicatorHtml = `<span class="expand-indicator" style="background: white; border-radius: 50%; padding: 0px 8px; font-weight: bold; border: 2px solid #111; font-size: 14px; position: absolute; right: -8px; top: -8px; box-shadow: 1px 1px 0px #000;">-</span>`;
            }

            const headerHtml = `<div class="comic-header" ${colorAttr}>${d.data.name}${indicatorHtml}</div>`;

            // Only render body box if there is body text
            let bodyHtml = '';
            if (d.data.body) {
                // Se agregó max-height: 140px y margin auto
                let parsedBody = d.data.body.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" style="max-width: 100%; max-height: 140px; margin: 8px auto 0 auto; object-fit: contain; border-radius: 8px; display: block; border: 2px solid var(--node-border);">');
                parsedBody = parsedBody.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
                parsedBody = parsedBody.replace(/\*([^*]+)\*/g, '<em>$1</em>');
                bodyHtml = `<div class="comic-body">${parsedBody}</div>`;
            } else if (!d.children && !d._children) {
                // To match user request, put dummy text if empty leaf
                bodyHtml = `<div class="comic-body">Añade contenido debajo de este elemento en el editor.</div>`;
            }

            return headerHtml + bodyHtml;
        });

    const nodeUpdate = nodeEnter.merge(node);

    nodeUpdate.transition()
        .duration(duration)
        .attr('transform', d => `translate(${d.y},${d.x})`);

    // We must update the internal HTML if text changes
    nodeUpdate.select('.comic-card-container')
        .html(d => {
            if (d.depth === 0) {
                return `<div class="root-card">${d.data.name}</div>`;
            }
            const colorAttr = `style="--header-color: ${d.branchColor};"`;

            // Add a visual indicator if it has children or hidden children
            let indicatorHtml = '';
            if (d._children && d._children.length > 0) {
                // Has hidden children
                indicatorHtml = `<span class="expand-indicator" style="background: white; border-radius: 50%; padding: 0px 6px; font-weight: bold; border: 2px solid #111; font-size: 14px; position: absolute; right: -8px; top: -8px; box-shadow: 1px 1px 0px #000;">+</span>`;
            } else if (d.children && d.children.length > 0) {
                // Has visible children
                indicatorHtml = `<span class="expand-indicator" style="background: white; border-radius: 50%; padding: 0px 8px; font-weight: bold; border: 2px solid #111; font-size: 14px; position: absolute; right: -8px; top: -8px; box-shadow: 1px 1px 0px #000;">-</span>`;
            }

            const headerHtml = `<div class="comic-header" ${colorAttr}>${d.data.name}${indicatorHtml}</div>`;

            let bodyHtml = '';
            if (d.data.body) {
                // Se agregó max-height: 140px y margin auto
                let parsedBody = d.data.body.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" style="max-width: 100%; max-height: 140px; margin: 8px auto 0 auto; object-fit: contain; border-radius: 8px; display: block; border: 2px solid var(--node-border);">');
                parsedBody = parsedBody.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
                parsedBody = parsedBody.replace(/\*([^*]+)\*/g, '<em>$1</em>');
                bodyHtml = `<div class="comic-body">${parsedBody}</div>`;
            } else if (!d.children && !d._children) {
                bodyHtml = `<div class="comic-body">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.</div>`;
            }
            return headerHtml + bodyHtml;
        });

    nodeUpdate.select('foreignObject')
        .transition()
        .duration(duration)
        .style('opacity', 1);

    const nodeExit = node.exit().transition()
        .duration(duration)
        .attr('transform', d => `translate(${source.y},${source.x})`)
        .remove();

    nodeExit.select('foreignObject').style('opacity', 1e-6);

    // ----------- LINKS -----------
    const link = g.selectAll('path.link')
        .data(links, d => d.id);

    const linkEnter = link.enter().insert('path', "g")
        .attr("class", "link")
        .attr("marker-end", "url(#arrow)")
        .attr('d', d => {
            const o = { x: source.x0, y: source.y0 };
            return diagonal(o, o);
        });

    const linkUpdate = linkEnter.merge(link);

    linkUpdate.transition()
        .duration(duration)
        .style("stroke", "var(--node-border)")
        .attr('d', d => {
            // Adjust offset so lines don't pierce inside the card bounds
            const isRoot = d.parent.depth === 0;
            const parentX = d.parent.x;

            // Ajustar altura de salida dependiendo de qué tan ancha es la tarjeta del centro vs el resto
            let parentY;
            if (isRoot) {
                // Card central es más angosta, origen exacto desde el borde de la píldora "BI" (que está dentro de la caja virtual de +-90)
                parentY = d.parent.y + (d.isLeft ? -75 : 75);
            } else {
                parentY = d.parent.y + (d.isLeft ? -280 : 280);
            }

            const childX = d.x;
            // Target arrow edge (espacio antes de box de texto: termina visualmente simétrico)
            const childY = d.y + (d.isLeft ? -10 : 10);

            // We use a custom curved path
            return `M ${parentY} ${parentX}
                    C ${(parentY + childY) / 2} ${parentX},
                      ${(parentY + childY) / 2} ${childX},
                      ${childY} ${childX}`;
        });

    const linkExit = link.exit().transition()
        .duration(duration)
        .attr('d', d => {
            const o = { x: source.x, y: source.y };
            return `M ${o.y} ${o.x} C ${o.y} ${o.x}, ${o.y} ${o.x}, ${o.y} ${o.x}`;
        })
        .remove();

    nodes.forEach(d => {
        d.x0 = d.x;
        d.y0 = d.y;
    });
}

// Custom diagonal since we modified the Y offsets manually above
function diagonal(s, d) {
    return `M ${s.y} ${s.x} C ${(s.y + d.y) / 2} ${s.x}, ${(s.y + d.y) / 2} ${d.x}, ${d.y} ${d.x}`;
}

function click(event, d) {
    if (d.depth === 0) return; // don't collapse root
    if (d.children) {
        d._children = d.children;
        d.children = null;
    } else {
        d.children = d._children;
        d._children = null;
    }
    update(d);
}

// Live update
let debounceTimer;
markdownInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        const text = markdownInput.value.split('\n');
        const newData = parseMarkdownToTree(text);
        renderMindmap(newData);
    }, 500);
});

// Init on load
fetch('datos.md')
    .then(response => response.text())
    .then(text => {
        markdownInput.value = text;
        const initialData = parseMarkdownToTree(text.split('\n'));
        renderMindmap(initialData);
    })
    .catch(err => {
        console.error("Error cargando datos.md:", err);
        // Fallback root if file fails to load
        renderMindmap({ name: "Error cargando datos.md", children: [] });
    });

window.addEventListener('resize', () => {
    width = container.clientWidth;
    height = container.clientHeight;
});
