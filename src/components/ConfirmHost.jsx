import ConfirmDialog from "./ConfirmDialog";
import { answer, useConfirm } from "../stores/confirm";

export default function ConfirmHost() {
  const options = useConfirm((s) => s.options);
  if (!options) return null;
  return (
    <ConfirmDialog
      {...options}
      onConfirm={() => answer(true)}
      onCancel={() => answer(false)}
    />
  );
}
