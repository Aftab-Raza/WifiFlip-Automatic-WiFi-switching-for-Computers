function decide({primary, alternates}, network, preference, blocked) {
    if (!primary || !alternates.length) return {reason:"Choose your Wi-Fi networks."};
    if (!network.current || !(network.current === primary || alternates.includes(network.current)))
        return {reason:"Connect to one of your selected networks to enable switching."};
    if (preference === "default" || (!blocked && preference !== "hotspot")) {
        if (network.current === primary) return {reason:"Using default Wi-Fi."};
        return network.visible.includes(primary) ? {targets:[primary], returning:true}
            : {reason:"Default Wi-Fi unavailable. Protected playback stays paused."};
    }
    if (alternates.includes(network.current)) return {reason:"Using a selected hotspot."};
    const targets = alternates.filter(name => network.visible.includes(name));
    return targets.length ? {targets, returning:false} : {reason:"No selected hotspot available."};
}
if (typeof module !== "undefined") module.exports = decide;
