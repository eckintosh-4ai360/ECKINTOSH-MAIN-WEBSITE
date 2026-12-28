import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Play, X } from 'lucide-react';
import type { Product } from '../data/contentData';
import { SYSTEM_MEDIA } from '../data/siteMedia';
import { useBodyScrollLock } from '../hooks';
import { systemFor } from '../systems/registry';
import { SystemViewer } from '../systems/SystemViewer';
import { ACCENTS } from '../systems/theme';
import { Photo } from './ui';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onOpenPlanner: (productName?: string) => void;
}

export function ProductModal({ product, onClose, onOpenPlanner }: ProductModalProps) {
  useBodyScrollLock(Boolean(product));
  if (!product) return null;

  return (
    <ProductDetails
      key={product.id}
      product={product}
      onClose={onClose}
      onOpenPlanner={onOpenPlanner}
    />
  );
}

function ProductDetails({ product, onClose, onOpenPlanner }: ProductModalProps & { product: Product }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const demoToggle = useRef<HTMLButtonElement>(null);
  const switching = useRef(false);
  const [showDemo, setShowDemo] = useState(false);
  const system = systemFor(product.id);
  const media = SYSTEM_MEDIA[product.id];
  const modules = product.modules ?? [];
  const roles = product.roles ?? [];

  useLayoutEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);

  function switchView() {
    switching.current = true;
    setShowDemo(!showDemo);
  }

  useLayoutEffect(() => {
    if (!switching.current) return;
    switching.current = false;
    dialog.current?.scrollTo({ top: 0, behavior: 'instant' });
    demoToggle.current?.focus({ preventScroll: true });
  }, [showDemo]);

  return (
    <dialog
      ref={dialog}
      className="system-detail"
      aria-labelledby="system-title"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="system-sheet">
        <header className={showDemo ? 'system-header demo-header' : 'system-header'}>
          {showDemo ? (
            <button ref={demoToggle} type="button" className="studio-link" onClick={switchView}>
              <ArrowLeft aria-hidden="true" /> Back to overview
            </button>
          ) : null}
          <div>
            {!showDemo && (
              <p className="system-status">
                {product.status === 'Live in Production' ? (
                  <><span aria-hidden="true" />Live in production</>
                ) : product.status}
              </p>
            )}
            <h2 id="system-title">{product.name}</h2>
          </div>
          <button className="system-close" type="button" aria-label="Close system details" onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        </header>

        {showDemo && system ? (
          <div className="system-demo">
            <SystemViewer system={system} accent={ACCENTS.blue} />
          </div>
        ) : (
          <>
            <div className={system ? 'system-overview has-demo' : 'system-overview'}>
              <div className="system-copy">
                <p>{product.description}</p>
                {product.keyFeatures?.length > 0 && (
                  <ul className="detail-list">
                    {product.keyFeatures.map((feature) => <li key={feature}>{feature}</li>)}
                  </ul>
                )}
              </div>

              {system && (
                <button ref={demoToggle} type="button" className="system-preview" onClick={switchView}>
                  {media && (
                    <span className="system-preview-image">
                      {media.screenshot ? (
                        <img src={media.screenshot.src} alt="" />
                      ) : media.photo && (
                        <Photo photo={media.photo} sizes="(max-width: 699px) 112px, 420px" />
                      )}
                    </span>
                  )}
                  <span className="system-preview-label">
                    <Play aria-hidden="true" /> Watch demo
                    <span>{system.scenes.reduce((total, scene) => total + scene.duration, 0)} sec</span>
                  </span>
                </button>
              )}
            </div>

            {(modules.length > 0 || roles.length > 0) && (
              <details className="system-modules">
                <summary>
                  {modules.length > 0 && roles.length > 0 ? 'Modules and roles' : modules.length > 0 ? 'Modules' : 'Roles'}
                  <ChevronDown aria-hidden="true" />
                </summary>
                <div className="system-specs">
                  {modules.length > 0 && (
                    <dl>
                      {modules.map((module) => (
                        <div key={module.name}>
                          <dt>{module.name}</dt>
                          <dd>{module.desc}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {roles.length > 0 && (
                    <div>
                      <h3>Who uses it</h3>
                      <p>{roles.join(', ')}</p>
                      <p>Set permissions for each role and review activity in the audit log.</p>
                    </div>
                  )}
                </div>
              </details>
            )}
          </>
        )}

        <footer className="system-footer">
          <p>{product.pricingNote}</p>
          <button
            type="button"
            className="studio-button"
            onClick={() => {
              onClose();
              onOpenPlanner(`Deployment enquiry: ${product.name}`);
            }}
          >
            Request a demo <ArrowRight aria-hidden="true" />
          </button>
        </footer>
      </div>
    </dialog>
  );
}
