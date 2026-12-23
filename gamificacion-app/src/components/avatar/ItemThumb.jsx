import { Shirt } from "lucide-react";
import useSnapshot from "./useSnapshot";
import { getItemColor } from "../../avatar/catalog.js";

/** Miniatura de un objeto, con el color y el cuerpo del personaje. */
const ItemThumb = ({ item, avatar, className = "" }) => {
    const body = avatar?.body || "female";
    const look = item.slot === "hair" ? [avatar?.skin, avatar?.hairColor] : [getItemColor(avatar, item)];
    const url = useSnapshot([item.id, body, ...look].join("|"), ({ renderItem }) => renderItem(item, { ...avatar, body }));

    return url
        ? <img src={url} alt="" draggable="false" className={`object-contain ${className}`} />
        : <span className={`flex items-center justify-center text-slate-600 ${className}`}><Shirt className="h-7 w-7" /></span>;
};

export default ItemThumb;
