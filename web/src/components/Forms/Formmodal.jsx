import { useEffect } from "react";
import { createPortal } from "react-dom";

// Shared dialog shell for every form in the app: dimmed backdrop, centered card,
// header with title and close button. Closes on Escape or a click on the backdrop.
export default function Formmodal({ title, subtitle, onClose, children, width }) {
    useEffect(() => {
        function handleKey(e) {
            if (e.key === "Escape") onClose();
        }
        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, [onClose]);

    return createPortal(
        <div className="formBackdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div className="formCard" role="dialog" aria-modal="true" aria-labelledby="formCardTitle" style={width ? { maxWidth: width } : undefined}>
                <div className="formCardHeader">
                    <div>
                        <h2 className="formCardTitle" id="formCardTitle">{title}</h2>
                        {subtitle && <p className="formCardSubtitle">{subtitle}</p>}
                    </div>
                    <button type="button" className="formCloseButton" aria-label="Close" onClick={onClose}>
                        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body
    );
}
