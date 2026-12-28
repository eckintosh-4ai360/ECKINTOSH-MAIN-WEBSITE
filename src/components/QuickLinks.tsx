import { ArrowUpRight } from 'lucide-react';
import type { Product } from '../data/contentData';

interface QuickLinksProps {
  products: Product[];
  customTopic: string;
  onSelectProduct: (product: Product) => void;
  onOpenPlanner: (topic?: string) => void;
}

export function QuickLinks({ products, customTopic, onSelectProduct, onOpenPlanner }: QuickLinksProps) {
  return (
    <nav aria-label="Jump to a system" className="system-shortcuts">
      <ul className="studio-wrap">
        {products.map((product) => (
          <li key={product.id}>
            <button type="button" onClick={() => onSelectProduct(product)}>{product.shortName}</button>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => onOpenPlanner(customTopic)}>
            Custom build <ArrowUpRight aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
