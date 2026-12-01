let vendorDbReady = false;
async function loadJsonData() {
    try {
        const url = chrome.runtime.getURL('mac-vendors-export.json');
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Failed to load MAC vendor db: status: ${response.status}`);
        }

        const data = await response.json();

        vendorDbReady = true;
        return data;
    } catch (error) {
        console.error('Failed to load MAC vendor db:', error);
    }
}

const MAC_PREFIX_LEN = 8; // with colons

// mac prefix <> vendor name
const vendorMap = new Map();
let macVendorDb;
async function buildVendorMap() {
    macVendorDb = await loadJsonData();
    if (!vendorDbReady) return;
    for (const entry of macVendorDb) {
        if (entry.private && entry.vendorName === "") {
            vendorMap.set(entry.macPrefix, "private");
        } else {
            vendorMap.set(entry.macPrefix, entry.vendorName);
        }
    }
}

function getMacPrefix(mac) {
    return mac.slice(0, MAC_PREFIX_LEN);
}

// For LAAs second digit is a 2, 6, A or E
function checkMacIsLocallyAdministered(mac) {
    return ['2', '6', 'A', 'E'].includes(mac.slice(1, 2));
}

// Multicast MAC second digit is 3, 7, B or F
function checkMacIsMulticast(mac) {
    return ['3', '7', 'B', 'F'].includes(mac.slice(1, 2));
}

function getVendor(mac) {
    if (!vendorDbReady) return undefined;
    const macPrefix = getMacPrefix(mac);
    if (macPrefix.length !== MAC_PREFIX_LEN) return undefined;
    let vendor = vendorMap.get(macPrefix);
    console.log(vendor);
    
    
    if (vendor == undefined && checkMacIsLocallyAdministered(macPrefix)) {
        return "*LAA";
    }
    if (vendor == undefined && checkMacIsMulticast(macPrefix)) {
        return "*Multicast"
    }
    return vendor;
}

function handleMessages(message, sender, sendResponse) {
    if (message.type !== "get-vendor") return;
    let { mac } = message;
    if (!mac) {
        sendResponse({ vendor: undefined });
        return;
    }
    sendResponse({ vendor: getVendor(mac) });
}

browser.runtime.onMessage.addListener(handleMessages);

buildVendorMap();