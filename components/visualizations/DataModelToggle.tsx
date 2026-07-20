"use client";

import { useState } from "react";

// A single fixed example dataset — a recipe, its author, and its
// ingredients — rendered three ways. All data below is static and
// illustrative; there is no general-purpose conversion logic here.

type Tab = "relational" | "document" | "graph";

const authors = [{ id: "a1", name: "Priya Nair" }];

const recipes = [
  { id: "r1", title: "Spiced Lentil Soup", author_id: "a1", servings: 4 },
  { id: "r2", title: "Roasted Cumin Carrots", author_id: "a1", servings: 2 },
];

const ingredients = [
  { id: "i1", name: "red lentils" },
  { id: "i2", name: "cumin" },
  { id: "i3", name: "onion" },
  { id: "i4", name: "vegetable broth" },
  { id: "i5", name: "coconut milk" },
  { id: "i6", name: "carrots" },
  { id: "i7", name: "olive oil" },
];

const recipeIngredients = [
  { recipe_id: "r1", ingredient_id: "i1", quantity: "1", unit: "cup" },
  { recipe_id: "r1", ingredient_id: "i2", quantity: "1", unit: "tsp" },
  { recipe_id: "r1", ingredient_id: "i3", quantity: "1", unit: "whole" },
  { recipe_id: "r1", ingredient_id: "i4", quantity: "4", unit: "cups" },
  { recipe_id: "r1", ingredient_id: "i5", quantity: "0.5", unit: "cup" },
  { recipe_id: "r2", ingredient_id: "i6", quantity: "1", unit: "lb" },
  { recipe_id: "r2", ingredient_id: "i2", quantity: "2", unit: "tsp" },
  { recipe_id: "r2", ingredient_id: "i7", quantity: "2", unit: "tbsp" },
];

const documentExample = {
  id: "recipe_r1",
  title: "Spiced Lentil Soup",
  servings: 4,
  author: { name: "Priya Nair" },
  ingredients: [
    { name: "red lentils", quantity: "1 cup" },
    { name: "cumin", quantity: "1 tsp" },
    { name: "onion", quantity: "1 whole" },
    { name: "vegetable broth", quantity: "4 cups" },
    { name: "coconut milk", quantity: "0.5 cup" },
  ],
};

type GraphNode = {
  id: string;
  label: string;
  type: "author" | "recipe" | "ingredient";
  x: number;
  y: number;
};

type GraphEdge = {
  from: string;
  to: string;
  label: string;
};

const graphNodes: GraphNode[] = [
  { id: "a1", label: "Priya Nair", type: "author", x: 350, y: 30 },
  { id: "r1", label: "Spiced Lentil Soup", type: "recipe", x: 140, y: 150 },
  { id: "r2", label: "Roasted Cumin Carrots", type: "recipe", x: 560, y: 150 },
  { id: "i1", label: "red lentils", type: "ingredient", x: 40, y: 290 },
  { id: "i3", label: "onion", type: "ingredient", x: 140, y: 290 },
  { id: "i4", label: "vegetable broth", type: "ingredient", x: 250, y: 290 },
  { id: "i5", label: "coconut milk", type: "ingredient", x: 360, y: 290 },
  { id: "i2", label: "cumin", type: "ingredient", x: 460, y: 290 },
  { id: "i6", label: "carrots", type: "ingredient", x: 570, y: 290 },
  { id: "i7", label: "olive oil", type: "ingredient", x: 670, y: 290 },
];

const graphEdges: GraphEdge[] = [
  { from: "r1", to: "a1", label: "WRITTEN_BY" },
  { from: "r2", to: "a1", label: "WRITTEN_BY" },
  { from: "r1", to: "i1", label: "USES 1 cup" },
  { from: "r1", to: "i3", label: "USES 1 whole" },
  { from: "r1", to: "i4", label: "USES 4 cups" },
  { from: "r1", to: "i5", label: "USES 0.5 cup" },
  { from: "r1", to: "i2", label: "USES 1 tsp" },
  { from: "r2", to: "i2", label: "USES 2 tsp" },
  { from: "r2", to: "i6", label: "USES 1 lb" },
  { from: "r2", to: "i7", label: "USES 2 tbsp" },
];

const nodeById = new Map(graphNodes.map((n) => [n.id, n]));

const nodeColor: Record<GraphNode["type"], string> = {
  author: "fill-purple-200 dark:fill-purple-900 stroke-purple-500",
  recipe: "fill-orange-200 dark:fill-orange-900 stroke-orange-600",
  ingredient: "fill-neutral-200 dark:fill-neutral-800 stroke-neutral-500",
};

const tabs: { id: Tab; label: string }[] = [
  { id: "relational", label: "Relational" },
  { id: "document", label: "Document" },
  { id: "graph", label: "Graph" },
];

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="text-left px-2 py-1 border-b border-neutral-300 dark:border-neutral-700 font-medium">
      {children}
    </th>
  );
}

function Td({
  children,
  fk,
  pk,
}: {
  children: React.ReactNode;
  fk?: boolean;
  pk?: boolean;
}) {
  return (
    <td
      className={`px-2 py-1 border-b border-neutral-200 dark:border-neutral-800 ${
        pk
          ? "text-orange-700 dark:text-orange-400 font-semibold"
          : fk
            ? "text-purple-700 dark:text-purple-400"
            : ""
      }`}
    >
      {children}
    </td>
  );
}

function TableCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-neutral-300 dark:border-neutral-700 rounded p-3 overflow-x-auto">
      <p className="text-sm font-medium mb-2">{title}</p>
      <table className="text-xs w-full border-collapse">{children}</table>
    </div>
  );
}

export function DataModelToggle() {
  const [tab, setTab] = useState<Tab>("relational");

  return (
    <div className="space-y-4 border border-neutral-300 dark:border-neutral-700 rounded p-6">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1 rounded text-sm ${
              tab === t.id
                ? "bg-orange-600 text-white"
                : "bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "relational" && (
        <div className="space-y-4">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Orange = primary key. Purple = foreign key. Three normalized
            tables, joined at query time.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TableCard title="authors">
              <thead>
                <tr>
                  <Th>id</Th>
                  <Th>name</Th>
                </tr>
              </thead>
              <tbody>
                {authors.map((a) => (
                  <tr key={a.id}>
                    <Td pk>{a.id}</Td>
                    <Td>{a.name}</Td>
                  </tr>
                ))}
              </tbody>
            </TableCard>

            <TableCard title="recipes">
              <thead>
                <tr>
                  <Th>id</Th>
                  <Th>title</Th>
                  <Th>author_id</Th>
                  <Th>servings</Th>
                </tr>
              </thead>
              <tbody>
                {recipes.map((r) => (
                  <tr key={r.id}>
                    <Td pk>{r.id}</Td>
                    <Td>{r.title}</Td>
                    <Td fk>{r.author_id}</Td>
                    <Td>{r.servings}</Td>
                  </tr>
                ))}
              </tbody>
            </TableCard>

            <TableCard title="ingredients">
              <thead>
                <tr>
                  <Th>id</Th>
                  <Th>name</Th>
                </tr>
              </thead>
              <tbody>
                {ingredients.map((i) => (
                  <tr key={i.id}>
                    <Td pk>{i.id}</Td>
                    <Td>{i.name}</Td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          </div>

          <TableCard title="recipe_ingredients (join table)">
            <thead>
              <tr>
                <Th>recipe_id</Th>
                <Th>ingredient_id</Th>
                <Th>quantity</Th>
                <Th>unit</Th>
              </tr>
            </thead>
            <tbody>
              {recipeIngredients.map((ri, idx) => (
                <tr key={idx}>
                  <Td fk>{ri.recipe_id}</Td>
                  <Td fk>{ri.ingredient_id}</Td>
                  <Td>{ri.quantity}</Td>
                  <Td>{ri.unit}</Td>
                </tr>
              ))}
            </tbody>
          </TableCard>
        </div>
      )}

      {tab === "document" && (
        <div className="space-y-2">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            One recipe as a single self-contained document. The author and
            every ingredient are embedded inline — no joins needed to read
            the whole recipe back.
          </p>
          <pre className="text-xs bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded p-3 overflow-x-auto">
            <code>{JSON.stringify(documentExample, null, 2)}</code>
          </pre>
        </div>
      )}

      {tab === "graph" && (
        <div className="space-y-2">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Nodes for the author, both recipes, and every ingredient. Notice
            &ldquo;cumin&rdquo; has two incoming USES edges — it is shared
            between recipes rather than duplicated.
          </p>
          <div className="overflow-x-auto">
            <svg
              viewBox="0 0 720 340"
              className="w-full min-w-[600px] h-auto"
            >
              {graphEdges.map((e, idx) => {
                const from = nodeById.get(e.from)!;
                const to = nodeById.get(e.to)!;
                return (
                  <line
                    key={idx}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    className="stroke-neutral-400 dark:stroke-neutral-600"
                    strokeWidth={1}
                  >
                    <title>{`${from.label} -[${e.label}]-> ${to.label}`}</title>
                  </line>
                );
              })}
              {graphNodes.map((n) => (
                <g key={n.id}>
                  <ellipse
                    cx={n.x}
                    cy={n.y}
                    rx={n.type === "ingredient" ? 45 : 60}
                    ry={20}
                    strokeWidth={1.5}
                    className={nodeColor[n.type]}
                  >
                    <title>{n.label}</title>
                  </ellipse>
                  <text
                    x={n.x}
                    y={n.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-neutral-900 dark:fill-neutral-100"
                    fontSize={10}
                  >
                    {n.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
