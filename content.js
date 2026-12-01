async function sleep(ms) {
    return new Promise((res) => {
        setTimeout(res, ms);
    });
}

const tableBodySelector = "div > article > div:nth-child(3) > wc-tablerenderer > div.wctbl__tables > div:nth-child(3) > table > tbody";

let shadowRootPath = [];
function querySelectorDeep(selector, root = document) {
    const found = root.querySelector(selector);
    if (found) {
        if (found.shadowRoot) shadowRootPath.push(found.shadowRoot);
        return found;
    }

    const elements = root.querySelectorAll("*");
    for (const el of elements) {
        if (el.shadowRoot) {
            const deepFound = querySelectorDeep(selector, el.shadowRoot);
            if (deepFound) {
                shadowRootPath.push(el.shadowRoot);
                return deepFound;
            };
        }
    }

    return null;
}

async function waitForTableBody(maxAttempts = 10) {
    for (let attempt = 1; attempt < maxAttempts; attempt++) {
        const el = querySelectorDeep(tableBodySelector);
        if (el) return el;

        await sleep(1000);
    }
}

function getTableRows(tableBody) {
    return tableBody.querySelectorAll("tr");
}

let vendorCache = new Map();
async function getVendorName(mac) {
    if (vendorCache.has(mac)) {
        return vendorCache.get(mac);
    }

    // vendor property on res is guaranteed
    const res = await browser.runtime.sendMessage({ type: "get-vendor", mac: mac });
    const { vendor } = res;
    if (vendor == undefined) {
        return undefined;
    }

    vendorCache.set(mac, vendor);
    return vendor;
}

let timer;
async function scheduleProcessTable() {
    if (timer) return;
    timer = setTimeout(async () => {
        timer = null;
        await processTable();
    }, 500);
}

let observing = false;
async function processTable() {
    let tbody;
    try {
        let el = await waitForTableBody(30);
        tbody = el;
        if (!observing) {
            let deepestShadowRoot = shadowRootPath[0];
            new MutationObserver(async () => {
                await scheduleProcessTable();
            }).observe(deepestShadowRoot, {
                subtree: true,
                childList: true
            });
            observing = true;
        }
    } catch (error) {
        console.log(error);
    }

    if (!tbody) return;

    let trows = getTableRows(tbody);
    if (!trows) return;

    for (const row of trows) {
        if (row.dataset.vendor) return;
        if (!row.children.length >= 4) continue;
        let macContainer = row.children[3];
        let mac = macContainer.innerText;
        let vendor = await getVendorName(mac);
        if (!vendor) continue;
        row.dataset.vendor = "1";
        macContainer.innerText = `${mac} (${vendor})`;
    }
}


const spaViewContainer = document.querySelector("#js3ContentBox");

function checkSpaIsOnNetworkPage() {
    let spaPath = spaViewContainer.shadowRoot.firstChild.getAttribute("path");
    return spaPath === "/home-network/network/network";
}

let debounceTimer;
function debouncePagechange() {
    if (debounceTimer) return;
    debounceTimer = setTimeout(() => {
        debounceTimer = null;
        // spa navigation, try to process table
        if (checkSpaIsOnNetworkPage()) processTable();
    }, 500);
}

if (!spaViewContainer) {
    console.warn("[MAC to Vendor] Could not find SPA view");
} else {
    try {
        new MutationObserver(debouncePagechange).observe(spaViewContainer.shadowRoot.firstChild, {
            attributes: true,
        });
    } catch (error) {
        console.warn("[MAC to Vendor] Could not find SPA shadow root");
    }

    if (checkSpaIsOnNetworkPage()) processTable();
}