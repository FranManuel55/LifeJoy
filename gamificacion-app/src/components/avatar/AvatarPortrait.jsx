import useSnapshot from "./useSnapshot";

/** Retrato del personaje. `fallback` se ve mientras se dibuja por primera vez. */
const AvatarPortrait = ({ avatar, fallback = null, className = "" }) => {
    const url = useSnapshot(JSON.stringify(avatar), ({ renderPortrait }) => renderPortrait(avatar), "lifejoy-portrait");
    return url ? <img src={url} alt="" className={`object-cover ${className}`} /> : fallback;
};

export default AvatarPortrait;
