import { model, Schema } from "mongoose";

const serviceSchema = new Schema({
  _id: { type: String },
  name: { type: String },
  basePrice: { type: Number },
  familyPrice: { type: Number },
  currency: { type: String },
});

serviceSchema.methods.getPrice = async function (occupants) {
  return { basePrice: occupants > 3 ? this.familyPrice : this.basePrice, currency: this.currency };
};

export default model("Service", serviceSchema);
