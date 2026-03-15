'use client';

import { useState, useCallback } from 'react';
import { JsonViewer } from '@textea/json-viewer';
import { Product } from '@/lib/db';
import { Category, ProductTreeNode } from '@/src/types/product.types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ChevronRight, ChevronDown, FolderOpen, Package, Edit, Trash2, Plus } from 'lucide-react';

interface JsonTreeManagerProps {
  products: Product[];
  categories: Category[];
  onUpdate?: (type: 'product' | 'category', id: string, data: any) => void;
  onDelete?: (type: 'product' | 'category', id: string) => void;
  onAdd?: (type: 'product' | 'category', data: any) => void;
}

export default function JsonTreeManager({
  products,
  categories,
  onUpdate,
  onDelete,
  onAdd,
}: JsonTreeManagerProps) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [editingNode, setEditingNode] = useState<{
    type: 'product' | 'category';
    data: Product | Category;
  } | null>(null);
  const [viewMode, setViewMode] = useState<'tree' | 'json'>('tree');

  // Build tree structure
  const buildTree = useCallback((): ProductTreeNode[] => {
    const tree: ProductTreeNode[] = [];
    const categoryMap = new Map<string, ProductTreeNode>();

    // Create category nodes
    categories.forEach((category) => {
      const node: ProductTreeNode = {
        id: category.id,
        name: category.name,
        type: 'category',
        data: category,
        children: [],
      };
      categoryMap.set(category.id, node);

      if (!category.parentId) {
        tree.push(node);
      }
    });

    // Build category hierarchy
    categories.forEach((category) => {
      if (category.parentId) {
        const parentNode = categoryMap.get(category.parentId);
        const childNode = categoryMap.get(category.id);
        if (parentNode && childNode) {
          parentNode.children?.push(childNode);
        }
      }
    });

    // Add products to their categories
    products.forEach((product) => {
      const categoryNode = categoryMap.get(product.categoryId);
      if (categoryNode) {
        categoryNode.children?.push({
          id: product.id,
          name: product.name,
          type: 'product',
          data: product,
        });
      }
    });

    return tree;
  }, [products, categories]);

  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const TreeNode = ({ node, level = 0 }: { node: ProductTreeNode; level?: number }) => {
    const isExpanded = expandedNodes.has(node.id);
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div>
        <div
          className={`flex items-center gap-2 py-2 px-3 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors`}
          style={{ paddingLeft: `${level * 20 + 12}px` }}
        >
          {hasChildren && (
            <button onClick={() => toggleNode(node.id)} className="p-0.5">
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          )}
          {!hasChildren && <div className="w-5" />}

          {node.type === 'category' ? (
            <FolderOpen className="h-4 w-4 text-blue-600" />
          ) : (
            <Package className="h-4 w-4 text-green-600" />
          )}

          <span className="flex-1 font-medium text-sm">{node.name}</span>

          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setEditingNode({ type: node.type, data: node.data });
              }}
            >
              <Edit className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                if (onDelete) {
                  onDelete(node.type, node.id);
                }
              }}
            >
              <Trash2 className="h-3 w-3 text-red-600" />
            </Button>
          </div>
        </div>

        {isExpanded && hasChildren && (
          <div>
            {node.children?.map((child) => (
              <TreeNode key={child.id} node={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  const tree = buildTree();

  return (
    <div className="space-y-6">
      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold tracking-tight">Product & Category Tree</CardTitle>
              <CardDescription className="mt-1.5 text-base">
                Visual hierarchy of all products and categories. Click to edit.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'tree' ? 'default' : 'outline'}
                size="lg"
                onClick={() => setViewMode('tree')}
                className={viewMode === 'tree' ? 'bg-purple-600 hover:bg-purple-700' : ''}
              >
                <FolderOpen className="h-5 w-5 mr-2" />
                Tree View
              </Button>
              <Button
                variant={viewMode === 'json' ? 'default' : 'outline'}
                size="lg"
                onClick={() => setViewMode('json')}
                className={viewMode === 'json' ? 'bg-purple-600 hover:bg-purple-700' : ''}
              >
                <Package className="h-5 w-5 mr-2" />
                JSON View
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {viewMode === 'tree' ? (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-white max-h-[600px] overflow-y-auto hover:border-purple-400 transition-colors">
              {tree.map((node) => (
                <TreeNode key={node.id} node={node} />
              ))}
            </div>
          ) : (
            <div className="max-h-[600px] overflow-y-auto border-2 rounded-lg p-4 bg-gray-50">
              <JsonViewer
                value={{ categories, products }}
                theme="light"
                displayDataTypes={false}
                displaySize={false}
                enableClipboard={true}
                quotesOnKeys={false}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingNode} onOpenChange={() => setEditingNode(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Edit {editingNode?.type === 'product' ? 'Product' : 'Category'}
            </DialogTitle>
            <DialogDescription>
              Make changes to the {editingNode?.type} data. Click save when done.
            </DialogDescription>
          </DialogHeader>

          {editingNode && (
            <div className="space-y-4 py-4">
              {editingNode.type === 'product' ? (
                <ProductEditForm
                  product={editingNode.data as Product}
                  onSave={(data) => {
                    if (onUpdate) {
                      onUpdate('product', data.id, data);
                    }
                    setEditingNode(null);
                  }}
                  onCancel={() => setEditingNode(null)}
                />
              ) : (
                <CategoryEditForm
                  category={editingNode.data as Category}
                  onSave={(data) => {
                    if (onUpdate) {
                      onUpdate('category', data.id, data);
                    }
                    setEditingNode(null);
                  }}
                  onCancel={() => setEditingNode(null)}
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Product Edit Form Component
function ProductEditForm({
  product,
  onSave,
  onCancel,
}: {
  product: Product;
  onSave: (data: Product) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState(product);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Name</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div>
          <Label>Series Number</Label>
          <Input
            value={formData.seriesNo || ''}
            onChange={(e) => setFormData({ ...formData, seriesNo: e.target.value })}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>SKU</Label>
          <Input
            value={formData.sku || ''}
            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
          />
        </div>
        <div>
          <Label>Part Number Prefix</Label>
          <Input
            value={formData.partNumberPrefix || ''}
            onChange={(e) => setFormData({ ...formData, partNumberPrefix: e.target.value })}
          />
        </div>
      </div>
      <div>
        <Label>Slug</Label>
        <Input
          value={formData.slug}
          onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
        />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          rows={4}
        />
      </div>
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="pricingEnabled"
          checked={formData.pricingEnabled}
          onChange={(e) =>
            setFormData({ ...formData, pricingEnabled: e.target.checked })
          }
          className="h-4 w-4"
        />
        <Label htmlFor="pricingEnabled">Enable Pricing</Label>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={() => onSave(formData)}>Save Changes</Button>
      </DialogFooter>
    </div>
  );
}

// Category Edit Form Component
function CategoryEditForm({
  category,
  onSave,
  onCancel,
}: {
  category: Category;
  onSave: (data: Category) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState(category);

  return (
    <div className="space-y-4">
      <div>
        <Label>Name</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
      </div>
      <div>
        <Label>Slug</Label>
        <Input
          value={formData.slug}
          onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
        />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea
          value={formData.description || ''}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          rows={3}
        />
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={() => onSave(formData)}>Save Changes</Button>
      </DialogFooter>
    </div>
  );
}
