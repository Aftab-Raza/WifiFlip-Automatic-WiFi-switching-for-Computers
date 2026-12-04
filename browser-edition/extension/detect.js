// Executed in Chrome's isolated world on the active top-level document.
function isNetworkBlock(title, heading, body) {
    const banner = (title + " " + heading).toLowerCase();
    const text = body.toLowerCase();
    return (/web (page|site) blocked|website blocked|web filter violation|access denied/.test(banner)
        && /fortiguard|fortigate|sophos web protection|palo alto networks|sonicwall/.test(text))
        || (/website blocked|access blocked|access denied/.test(banner)
        && /blocked (by|as per) (your |the )?(network administrator|institution.s policy|institute.s policy)/.test(text));
}
if (typeof module !== "undefined") module.exports = isNetworkBlock;
