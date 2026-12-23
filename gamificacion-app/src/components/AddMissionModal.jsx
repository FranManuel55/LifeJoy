import { useState, useEffect } from "react";
import { Heart, Minus, Plus, Sparkles, X } from "lucide-react";
import Modal from "./ui/Modal";
import { useGame } from "../context/GameContext";
import { CATEGORY_CONFIG } from "../utils/constants";
import { categoryAccent } from "../utils/theme";
import { FREQUENCY_RULES } from "../utils/gameRules";
import { getTaskDamage } from "../utils/gameMechanics";

const PERIOD_LABELS = { daily: "por día", weekly: "por semana", monthly: "por mes" };

const LABEL = "mb-2 block text-sm font-medium text-slate-300";

const AddMissionModal = ({ isOpen, onClose, initialData = null, onSave }) => {
    const { gameState } = useGame();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "health",
        frequency: "daily",
        targetCount: 1,
    });

    const [error, setError] = useState("");

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({
                    title: initialData.title || "",
                    description: initialData.description || "",
                    category: initialData.category || "health",
                    frequency: initialData.frequency || "daily",
                    targetCount: initialData.targetCount || 1,
                });
            } else {
                setFormData({
                    title: "",
                    description: "",
                    category: Object.keys(gameState.categories).find(key => gameState.categories[key].isActive !== false) || "health",
                    frequency: "daily",
                    targetCount: 1,
                });
            }
            setError("");
        }
        // Solo al abrir: si dependiera de gameState, cada sincronización con
        // Firestore borraría lo que el usuario está escribiendo.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, initialData]);

    const activeCategories = Object.entries(gameState.categories)
        .filter(([, cat]) => cat.isActive !== false)
        .map(([key, cat]) => ({ id: key, label: cat.label }));

    const frequencyRule = FREQUENCY_RULES[formData.frequency] || FREQUENCY_RULES.daily;
    // Al editar sin cambiar la frecuencia, la misión conserva sus valores propios
    const keepsValues = initialData && (initialData.frequency || "daily") === formData.frequency;
    const currentRule = keepsValues
        ? { ...frequencyRule, xp: initialData.reward ?? frequencyRule.xp, penalty: initialData.penalty ?? frequencyRule.penalty }
        : frequencyRule;
    const isRepeatable = formData.targetCount > 1;
    // El daño real depende del nivel del área y de tu Salud
    const damage = getTaskDamage({ ...formData, penalty: currentRule.penalty }, gameState.categories);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.title.trim()) {
            setError("El título es obligatorio");
            return;
        }

        if (formData.targetCount < 1 || formData.targetCount > 30) {
            setError("La cantidad debe estar entre 1 y 30");
            return;
        }

        const missionData = {
            ...formData,
            targetCount: parseInt(formData.targetCount),
            reward: currentRule.xp,
            penalty: currentRule.penalty,
        };

        onSave(missionData);
        onClose();
    };

    if (!isOpen) return null;

    const setField = (field, value) => setFormData({ ...formData, [field]: value });
    const setTargetCount = (value) => setField("targetCount", Math.min(30, Math.max(1, value)));

    return (
        <Modal label={initialData ? "Editar misión" : "Nueva misión"} onClose={onClose} width="max-w-md" sheet>
            <div className="flex items-center justify-between px-5 pt-5">
                <h2 className="font-display text-2xl font-bold text-white">
                    {initialData ? "Editar misión" : "Nueva misión"}
                </h2>
                <button onClick={onClose} className="icon-btn -mr-2" aria-label="Cerrar">
                    <X className="h-5 w-5" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
                <div>
                    <label htmlFor="mission-title" className={LABEL}>Título</label>
                    <input
                        id="mission-title"
                        type="text"
                        value={formData.title}
                        onChange={(e) => setField("title", e.target.value)}
                        placeholder="Ej: Ir al gimnasio"
                        className="field"
                        autoFocus
                    />
                </div>

                <div>
                    <label htmlFor="mission-description" className={LABEL}>Descripción (opcional)</label>
                    <textarea
                        id="mission-description"
                        value={formData.description}
                        onChange={(e) => setField("description", e.target.value)}
                        placeholder="Detalles extra..."
                        rows={2}
                        className="field resize-none"
                    />
                </div>

                <fieldset>
                    <legend className={LABEL}>Área</legend>
                    <div className="grid grid-cols-3 gap-2">
                        {activeCategories.map(({ id, label }) => {
                            const Icon = CATEGORY_CONFIG[id]?.icon || Sparkles;
                            return (
                                <RadioOption
                                    key={id}
                                    name="category"
                                    checked={formData.category === id}
                                    onSelect={() => setField("category", id)}
                                    style={categoryAccent(id)}
                                    className="flex-col gap-1.5 py-3"
                                >
                                    <Icon className="h-5 w-5 text-accent" />
                                    {label}
                                </RadioOption>
                            );
                        })}
                    </div>
                </fieldset>

                <fieldset>
                    <legend className={LABEL}>Frecuencia</legend>
                    <div className="grid grid-cols-3 gap-2">
                        {Object.entries(FREQUENCY_RULES).map(([key, rule]) => (
                            <RadioOption
                                key={key}
                                name="frequency"
                                checked={formData.frequency === key}
                                onSelect={() => setField("frequency", key)}
                                className="py-2.5"
                            >
                                {rule.label}
                            </RadioOption>
                        ))}
                    </div>
                </fieldset>

                <div className="flex items-center justify-between gap-4">
                    <label htmlFor="mission-count" className="text-sm font-medium text-slate-300">
                        Veces {PERIOD_LABELS[formData.frequency]}
                    </label>
                    <div className="flex items-center gap-2">
                        <button type="button" onClick={() => setTargetCount(formData.targetCount - 1)} className="btn btn-quiet h-11 w-11" aria-label="Restar una vez">
                            <Minus className="h-4 w-4" />
                        </button>
                        <input
                            id="mission-count"
                            type="number"
                            min="1"
                            max="30"
                            value={formData.targetCount}
                            onChange={(e) => setTargetCount(parseInt(e.target.value) || 1)}
                            className="field !w-16 !px-0 !py-2 text-center font-display text-lg font-bold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        />
                        <button type="button" onClick={() => setTargetCount(formData.targetCount + 1)} className="btn btn-quiet h-11 w-11" aria-label="Sumar una vez">
                            <Plus className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/[0.07] text-sm text-slate-400">
                    <p className="bg-ink-800 p-3">
                        <span className="flex items-center gap-1.5 font-display text-lg font-bold text-brand-400">
                            <Sparkles className="h-4 w-4" /> +{currentRule.xp} XP
                        </span>
                        {isRepeatable ? `al llegar a ${formData.targetCount} veces` : "al completar"}
                    </p>
                    <p className="bg-ink-800 p-3">
                        <span className="flex items-center gap-1.5 font-display text-lg font-bold text-red-400">
                            <Heart className="h-4 w-4" /> −{damage} vida
                        </span>
                        y −{currentRule.xp} XP si no la cumples
                    </p>
                </div>

                {error && <p role="alert" className="text-center text-sm font-medium text-red-300">{error}</p>}

                {/* Siempre a la vista, aunque el formulario no entre en la pantalla */}
                <div className="sticky bottom-0 -mx-5 -mb-5 bg-ink-900 px-5 pb-5 pt-3">
                    <button type="submit" className="btn btn-lg btn-brand">
                        {initialData ? "Guardar cambios" : "Crear misión"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

const RadioOption = ({ name, checked, onSelect, style, className, children }) => (
    <label
        style={style}
        className={`flex cursor-pointer items-center justify-center rounded-xl border text-sm font-medium transition-colors
            has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-400
            ${checked ? "border-accent/70 bg-accent/15 text-white" : "border-white/[0.07] bg-white/[0.03] text-slate-400 hover:text-white"}
            ${className}`}
    >
        <input type="radio" name={name} checked={checked} onChange={onSelect} className="sr-only" />
        {children}
    </label>
);

export default AddMissionModal;
