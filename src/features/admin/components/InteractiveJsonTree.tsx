'use client';

import { useState, useCallback, useEffect } from 'react';
import { JsonViewer } from '@textea/json-viewer';
import { Product, Category } from '@/src/types/product.types';
import { useAssetLoader } from '@/hooks/use-asset-loader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  ChevronRight,
  ChevronDown,
  FolderOpen,
  Folder,
  Package,
  Edit,
  Trash2,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';

interface TreeNode {
  id: string;
  name: string;
  type: 'category' | 'product';
  data: Product | Category;
  children: TreeNode[];
  assetStatus?: {
    model: boolean;
    image: boolean;
  };
}

interface InteractiveJsonTreeProps {
  products: Product[];
  categories: Category[];
  onUpdate?: (type: 'product' | 'category', id: string, data: any) => Promise<void>;
  onDelete?: (type: 'product' | 'category', id: string) => Promise<void>;
  isDraftMode?: boolean;
}

export default function InteractiveJsonTree({
  products,
  categories,
  onUpdate,
  onDelete,
  isDraftMode = false,
}: InteractiveJsonTreeProps) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null);
  const [editingNode, setEditingNode] = useState<TreeNode | null>(null);
  const [viewMode, setViewMode] = useState<'tree' | 'json'>('tree');

  // Build tree structure with asset verification
  const buildTree = useCallback((): TreeNode[] => {
    const tree: TreeNode[] = [];
    const categoryMap = new Map<string, TreeNode>();

    // Create category nodes
    categories.forEach((category) => {
      const node: TreeNode = {
        id: category.id,
        name: category.name,
        type: 'category',
        data: category,
        children: [],
      };
      categoryMap.set(category.id, node);

      if (!category.parentId) {
        tree.push(node);
      } else {
        const parent = categoryMap.get(category.parentId);
        if (parent) {
          parent.children.push(node);
        } else {
          tree.push(node);
        }
      }
    });

    // Add products to categories
    products.forEach((product) => {
      const node: TreeNode = {
        id: product.id,
        name: product.name,
        type: 'product',
        data: product,
        children: [],
      };

      const category = categoryMap.get(product.categoryId);
      if (category) {
        category.children.push(node);
      } else {
        tree.push(node);
      }
    });

    return tree;
  }, [products, categories]);

  // Toggle node expansion
  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  // Expand all nodes
  const expandAll = () => {
    const allIds = new Set<string>();
    const traverse = (nodes: TreeNode[]) => {
      nodes.forEach((node) => {
        allIds.add(node.id);
        if (node.children.length > 0) {
          traverse(node.children);
        }
      });
    };
    traverse(tree);
    setExpandedNodes(allIds);
  };

  // Collapse all nodes
  const collapseAll = () => {
    setExpandedNodes(new Set());
  };

  const tree = buildTree();

  return (
    <div className="space-y-6">
      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold tracking-tight">
                Interactive JSON Tree
              </CardTitle>
              <CardDescription className="mt-1.5 text-base">
                Hierarchical view with asset verification. Click to edit, red icons indicate missing files.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                size="lg"
                variant="outline"
                onClick={expandAll}
              >
                Expand All
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={collapseAll}
              >
                Collapse All
              </Button>
              <Button
                size="lg"
                variant={viewMode === 'tree' ? 'default' : 'outline'}
                onClick={() => setViewMode('tree')}
                className={viewMode === 'tree' ? 'bg-purple-600 hover:bg-purple-700' : ''}
              >
                <FolderOpen className="h-5 w-5 mr-2" />
                Tree
              </Button>
              <Button
                size="lg"
                variant={viewMode === 'json' ? 'default' : 'outline'}
                onClick={() => setViewMode('json')}
                className={viewMode === 'json' ? 'bg-purple-600 hover:bg-purple-700' : ''}
              >
                <Package className="h-5 w-5 mr-2" />
                JSON
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {viewMode === 'tree' ? (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-white max-h-[600px] overflow-y-auto hover:border-purple-400 transition-colors">
              {tree.map((node) => (
                <TreeNodeComponent
                  key={node.id}
                  node={node}
                  level={0}
                  isExpanded={expandedNodes.has(node.id)}
                  onToggle={toggleNode}
                  onSelect={setSelectedNode}
                  onEdit={setEditingNode}
                  onDelete={onDelete}
                />
              ))}
            </div>
          ) : (
            <div className="max-h-[600px] overflow-y-auto border-2 rounded-lg p-4 bg-gray-50">
              <JsonViewer
                value={{ categories, products }}
                theme="light"
                displayDataTypes={false}
                displaySize={false}
                quotesOnKeys={false}
                indentWidth={4}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Side Panel */}
      <Sheet open={!!editingNode} onOpenChange={(open) => !open && setEditingNode(null)}>
        <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              Edit {editingNode?.type === 'product' ? 'Product' : 'Category'}
            </SheetTitle>
            <SheetDescription>
              Make changes to {editingNode?.name}. Asset status is verified in real-time.
            </SheetDescription>
          </SheetHeader>
          {editingNode && (
            <EditPanel
              node={editingNode}
              onSave={async (data) => {
                if (onUpdate) {
                  await onUpdate(editingNode.type, editingNode.id, data);
                }
                setEditingNode(null);
              }}
              onCancel={() => setEditingNode(null)}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

// Tree Node Component
function TreeNodeComponent({
  node,
  level,
  isExpanded,
  onToggle,
  onSelect,
  onEdit,
  onDelete,
}: {
  node: TreeNode;
  level: number;
  isExpanded: boolean;
  onToggle: (id: string) => void;
  onSelect: (node: TreeNode) => void;
  onEdit: (node: TreeNode) => void;
  onDelete?: (type: 'product' | 'category', id: string) => Promise<void>;
}) {
  const hasChildren = node.children.length > 0;
  const { paths } = useAssetLoader(node.id);
  const [assetStatus, setAssetStatus] = useState({ model: false, image: false });

  // Verify assets
  useEffect(() => {
    if (node.type === 'product') {
      const checkAssets = async () => {
        try {
          const [modelRes, imageRes] = await Promise.all([
            fetch(paths.model || '', { method: 'HEAD' }),
            fetch(paths.image || '', { method: 'HEAD' }),
          ]);
          setAssetStatus({
            model: modelRes.ok,
            image: imageRes.ok,
          });
        } catch {
          setAssetStatus({ model: false, image: false });
        }
      };
      checkAssets();
    }
  }, [node, paths]);

  const hasAssetIssues = node.type === 'product' && (!assetStatus.model || !assetStatus.image);

  return (
    <div className="relative">
      <div
        className={`
          flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-gray-100 cursor-pointer
          group transition-colors
          ${level > 0 ? 'ml-' + (level * 6) : ''}
        `}
        onClick={() => {
          if (hasChildren) {
            onToggle(node.id);
          }
          onSelect(node);
        }}
      >
        {/* Expand/Collapse Icon */}
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggle(node.id);
            }}
            className="p-1 hover:bg-gray-200 rounded"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-gray-600" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-600" />
            )}
          </button>
        ) : (
          <div className="w-6" />
        )}

        {/* Type Icon */}
        {node.type === 'category' ? (
          isExpanded ? (
            <FolderOpen className="h-5 w-5 text-blue-600" />
          ) : (
            <Folder className="h-5 w-5 text-blue-500" />
          )
        ) : (
          <Package className={`h-5 w-5 ${hasAssetIssues ? 'text-red-600' : 'text-green-600'}`} />
        )}

        {/* Name */}
        <span className="flex-1 font-medium text-sm">{node.name}</span>

        {/* Asset Status for Products */}
        {node.type === 'product' && (
          <div className="flex items-center gap-1">
            {assetStatus.model ? (
              <CheckCircle2 className="h-4 w-4 text-green-600" title="Model exists" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" title="Model missing" />
            )}
            {assetStatus.image ? (
              <CheckCircle2 className="h-4 w-4 text-green-600" title="Image exists" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" title="Image missing" />
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(node);
            }}
            className="h-8 w-8 p-0"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={async (e) => {
              e.stopPropagation();
              if (onDelete && confirm(`Delete ${node.name}?`)) {
                await onDelete(node.type, node.id);
              }
            }}
            className="h-8 w-8 p-0 hover:bg-red-100"
          >
            <Trash2 className="h-4 w-4 text-red-600" />
          </Button>
        </div>
      </div>

      {/* Children */}
      {isExpanded && hasChildren && (
        <div className="ml-6 border-l-2 border-gray-200">
          {node.children.map((child) => (
            <TreeNodeComponent
              key={child.id}
              node={child}
              level={level + 1}
              isExpanded={isExpanded}
              onToggle={onToggle}
              onSelect={onSelect}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Edit Panel Component
function EditPanel({
  node,
  onSave,
  onCancel,
}: {
  node: TreeNode;
  onSave: (data: any) => Promise<void>;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState(node.data);
  const [isSaving, setIsSaving] = useState(false);
  const { paths } = useAssetLoader(node.id);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(formData);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      {/* Asset Status */}
      {node.type === 'product' && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Asset Paths</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>
              <strong>Model:</strong> {paths.model || 'N/A'}
            </div>
            <div>
              <strong>Image:</strong> {paths.image || 'N/A'}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Form Fields */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={(formData as any).name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            value={(formData as any).slug}
            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
          />
        </div>

        {node.type === 'product' && (
          <>
            <div>
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                value={(formData as Product).price || ''}
                onChange={(e) =>
                  setFormData({ ...formData, price: parseFloat(e.target.value) })
                }
              />
            </div>

            <div>
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                value={(formData as Product).sku || ''}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              />
            </div>
          </>
        )}

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={(formData as any).description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="flex-1 bg-green-600 hover:bg-green-700"
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={isSaving}
        >
          <X className="h-4 w-4 mr-2" />
          Cancel
        </Button>
      </div>
    </div>
  );
}
