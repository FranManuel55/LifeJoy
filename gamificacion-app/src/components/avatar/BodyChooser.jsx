import AvatarViewer from "./AvatarViewer";
import { BODIES, createAvatar } from "../../avatar/catalog.js";

const PREVIEWS = BODIES.map(({ id, label }) => ({ id, label, avatar: createAvatar(id) }));

/** Primera visita: elegir el modelo base. */
const BodyChooser = ({ onChoose }) => (
    <section aria-label="Elige tu modelo">
        <div className="grid grid-cols-2 gap-3 md:gap-5">
            {PREVIEWS.map(({ id, label, avatar }) => (
                <div key={id} className="panel panel-accent flex flex-col p-3" style={{ "--accent": "var(--brand-400)" }}>
                    <AvatarViewer avatar={avatar} controls={false} focus="solo" label={`Modelo ${label.toLowerCase()}`} className="h-[42dvh] min-h-[16rem]" />
                    <button onClick={() => onChoose(id)} className="btn btn-lg btn-brand mt-3 !px-2">{label}</button>
                </div>
            ))}
        </div>
        <p className="mt-4 text-center text-sm text-slate-400">
            Después eliges piel, cabello y ropa. Puedes cambiar de modelo cuando quieras.
        </p>
    </section>
);

export default BodyChooser;
