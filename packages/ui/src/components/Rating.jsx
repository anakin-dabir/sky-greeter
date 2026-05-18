import { Rating as ReactRating, RoundedStar } from "@smastrom/react-rating";
import "@smastrom/react-rating/style.css";

/**
 * @param {object} props
 * @param {number} props.value
 * @param {Function} [props.onChange]
 * @param {boolean} [props.readOnly]
 * @param {number} [props.maxWidth]
 * @returns {import("react").ReactNode}
 */
export function Rating({ maxWidth = 120, readOnly, value, onChange }) {
  return <ReactRating style={{ maxWidth }} readOnly={readOnly} value={value} onChange={onChange} />;
}
