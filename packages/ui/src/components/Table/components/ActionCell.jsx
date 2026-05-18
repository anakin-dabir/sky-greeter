import { Tooltip } from "@heroui/react";
import { Edit, Eye, Trash2 } from "lucide-react";

/**
 * @param {object} props
 * @param {(_id: string) => void} [props.onEdit]
 * @param {(_id: string) => void} [props.onDelete]
 * @param {(_id: string) => void} [props.onView]
 *
 * @returns {import("react").ReactNode}
 */
export default function ActionCell({ onEdit, onDelete, item, onView }) {
  return (
    <div className="relative flex items-center gap-4 justify-self-end">
      <Tooltip content="View Details">
        <button
          hidden={!onView}
          onClick={e => {
            e.stopPropagation();
            onView && onView(item._id);
          }}
          className="text-lg text-[#409EDB] cursor-pointer active:opacity-50"
        >
          <Eye />
        </button>
      </Tooltip>

      <Tooltip content="Edit">
        <button
          hidden={!onEdit}
          onClick={e => {
            e.stopPropagation();
            onEdit && onEdit(item._id);
          }}
          className="text-lg text-default-500 cursor-pointer active:opacity-50"
        >
          <Edit />
        </button>
      </Tooltip>

      <Tooltip color="danger" content="Delete">
        <button
          hidden={!onDelete}
          onClick={e => {
            e.stopPropagation();
            onDelete && onDelete(item._id);
          }}
          className="text-lg text-danger cursor-pointer active:opacity-50"
        >
          <Trash2 />
        </button>
      </Tooltip>
    </div>
  );
}
