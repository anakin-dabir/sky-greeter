import { Trash2 } from "lucide-react";
import { Button, Container } from "..";

/**
 * @param {{buttonCallback: () => void, buttonLoading: boolean, buttonText: string}} props
 */
export function DangerZone({ buttonCallback, buttonLoading, buttonText }) {
  return (
    <Container heading="Danger Zone" className="bg-[#FFF1F1] border-red-100">
      <Button
        onClick={buttonCallback}
        loading={buttonLoading}
        className="bg-[#D00707] disabled:bg-[#D00707]! disabled:text-white! disabled:opacity-100!"
        startContent={<Trash2 size={20} />}
      >
        {buttonText}
      </Button>
      <div className="text-gray-600">Once you remove this account, there is no going back. Please be certain.</div>
    </Container>
  );
}
