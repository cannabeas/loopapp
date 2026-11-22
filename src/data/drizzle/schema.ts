import { relations } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const decks = sqliteTable("decks", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    titulo: text("titulo").notNull(),
    descricao: text("descricao"),
    publico: integer("publico", { mode: "boolean" }).notNull().default(false),
    criadoEm: text("criado_em").notNull()
});

export const cartoes = sqliteTable("cartoes", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    frente: text("frente").notNull(),
    verso: text("verso").notNull(),
    idDeck: integer("id_deck")
        .notNull()
        .references(() => decks.id, { onDelete: "cascade" })
});

export const decksRelations = relations(decks, ({ many }) => ({
    cartoes: many(cartoes)
}));

export const cartoesRelations = relations(cartoes, ({ one }) => ({
    deck: one(decks, {
        fields: [cartoes.idDeck],
        references: [decks.id]
    })
}));
