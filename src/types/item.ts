export interface Item {
  id: string;
  name: string;
  done: boolean;
  createdAt: string;
}

export type NewItem = Pick<Item, "name">;
export type ItemPatch = Partial<Pick<Item, "name" | "done">>;
