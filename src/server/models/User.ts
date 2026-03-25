import mongoose, { Schema, type Model } from "mongoose";

export type UserDocument = {
  name: string;
  email: string;
  password: string;
  createdAt: Date;
};

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: [true, "Please provide a name"] },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please add a valid email"],
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: 6,
      select: false,
    },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

export const User: Model<mongoose.InferSchemaType<typeof userSchema>> =
  mongoose.models.User || mongoose.model("User", userSchema);

