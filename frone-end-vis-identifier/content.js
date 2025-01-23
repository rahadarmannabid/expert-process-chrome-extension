function attachButtonToSVG(svg) {
    const btn = document.createElement("button");
    btn.textContent = "Send SVG";
    btn.style.position = "absolute";
    btn.style.zIndex = "1000";

    const rect = svg.getBoundingClientRect();
    btn.style.left = rect.left + "px";
    btn.style.top = rect.top + "px";

    btn.onclick = function() {
        sendSVGToServer(svg.outerHTML);
    };

    document.body.appendChild(btn);
}


function sendSVGToServer(svgData) {
    fetch('http://localhost:5006/svg', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ svg: svgData })
    })
    .then(response => {
        if (response.headers.get("content-type") && response.headers.get("content-type").includes("application/json")) {
            return response.json();
        } else {
            return response.text();
        }
    })
    .then(data => {
        window.open('http://localhost:5006', '_blank');
    })
    .catch(error => console.error('Error:', error));
}


const svgs = Array.from(document.getElementsByTagName('svg'));
console.log(`Detected ${svgs.length} SVGs on the page.`);
svgs.forEach(attachButtonToSVG);