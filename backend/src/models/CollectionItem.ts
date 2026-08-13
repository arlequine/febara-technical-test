import { Schema, model, Document, Types } from 'mongoose';

export interface ICollectionItem extends Document {
  userId: Types.ObjectId;
  pokemonId: number;
  pokemonName: string;
  pokemonImage: string | null;
  pokemonTypes: string[];
  notes?: string;
  addedAt: Date;
}

const collectionItemSchema = new Schema<ICollectionItem>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    pokemonId: {
      type: Number,
      required: true,
    },
    pokemonName: {
      type: String,
      required: true,
    },
    pokemonImage: {
      type: String,
      default: null,
    },
    pokemonTypes: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      maxlength: 500,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

collectionItemSchema.index({ userId: 1, pokemonId: 1 }, { unique: true });

export const CollectionItem = model<ICollectionItem>('CollectionItem', collectionItemSchema);
