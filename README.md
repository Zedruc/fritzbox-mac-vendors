# FRITZ!Box MAC Address Vendor Display

This extension compatible with chromium browsers enables the display of Vendor names next to device MAC addresses in the FRITZ!Box Web UI network overview tab.  
The extension has only been tested on the web interface of a FRITZ!Box 7590 on FRITZ!OS version 8.51, other FRITZ!Box versions or FRITZ!OS versions may not be compatible due to different UI layout.  

## Installing

Download this repository (Green "Code" Button > Download ZIP), and extract to a folder.
Open your browsers page to manage extensions, enable developer mode and click "Load Unpacked Extension".
Enter the folder the you just extracted to, it should have another subfolder called "fritzbox-mac-vendors-main", click that.
If you're unsure whether you have the correct folder, check whether the folder contains a file called manifest.json, that's the correct folder.

## Usage

Log into your FRITZ!Box web interface and navigate to "Home Network" > "Network".  
Once the table loads, all devices under "active connections" should have the vendor name displayed next to their MAC address.

## Credit

The MAC Address to Vendor lookup map is courtesy of [MACLookup](https://maclookup.app/downloads/json-database)
