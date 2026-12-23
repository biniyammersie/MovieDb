import { CheckCircle2 } from "lucide-react";
import styles from "./Toast.module.css";
import { useAppContext } from "../../Context/AppContext";

function Toast() {
  const { toast } = useAppContext();
  if (!toast) return null;

  return (
    <div className={styles.toast} role="status" aria-live="polite">
      <CheckCircle2 size={18} color="#46d369" />
      <span>{toast.message}</span>
    </div>
  );
}

export default Toast;
