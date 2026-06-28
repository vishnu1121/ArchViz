import { z } from 'zod';

/**
 * The architecture-graph data model — the single contract between the analyzer (producer)
 * and the web viewer (consumer). Every field is zod-validated so the JSON can't drift.
 */

/** Hierarchy levels, coarse → fine. `parentId` links a node to the level above it. */
export const NodeKindSchema = z.enum([
  'system',
  'subsystem',
  'module',
  'package',
  'file',
  'class',
  'function',
]);
export type NodeKind = z.infer<typeof NodeKindSchema>;

/** Relationship kinds between nodes. */
export const EdgeKindSchema = z.enum([
  'contains', // structural parent → child (mirrors parentId)
  'imports', // file/module imports another
  'depends', // higher-level dependency (package → package)
  'calls', // function → function (post-V1 enrichment)
]);
export type EdgeKind = z.infer<typeof EdgeKindSchema>;

/** Zero-based source location, used for file/class/function nodes. */
export const SourceRangeSchema = z.object({
  startLine: z.number().int().nonnegative(),
  startColumn: z.number().int().nonnegative(),
  endLine: z.number().int().nonnegative(),
  endColumn: z.number().int().nonnegative(),
});
export type SourceRange = z.infer<typeof SourceRangeSchema>;

export const ArchNodeSchema = z.object({
  id: z.string().min(1),
  kind: NodeKindSchema,
  name: z.string(),
  /** Parent in the drill-down hierarchy; absent for roots. */
  parentId: z.string().optional(),
  /** Repo-relative path for file/class/function nodes. */
  filePath: z.string().optional(),
  range: SourceRangeSchema.optional(),
  meta: z.record(z.unknown()).optional(),
});
export type ArchNode = z.infer<typeof ArchNodeSchema>;

export const ArchEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  kind: EdgeKindSchema,
  meta: z.record(z.unknown()).optional(),
});
export type ArchEdge = z.infer<typeof ArchEdgeSchema>;

export const ArchGraphMetaSchema = z
  .object({
    repoPath: z.string(),
    generatedAt: z.string(),
    analyzer: z.string(),
  })
  .partial();
export type ArchGraphMeta = z.infer<typeof ArchGraphMetaSchema>;

export const ArchGraphSchema = z.object({
  schemaVersion: z.literal(1),
  nodes: z.array(ArchNodeSchema),
  edges: z.array(ArchEdgeSchema),
  /** Ids of the top-level nodes to render first. */
  roots: z.array(z.string()),
  meta: ArchGraphMetaSchema.optional(),
});
export type ArchGraph = z.infer<typeof ArchGraphSchema>;

/** Current graph schema version. Bump when the shape changes. */
export const SCHEMA_VERSION = 1 as const;
