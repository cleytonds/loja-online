import { FiChevronDown, FiEdit2, FiMoreVertical, FiPlus, FiTrash2 } from 'react-icons/fi';
import { montarUrlImagem } from '../../utils/imagem.js';

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function ProductImage({ product }) {
  const source = montarUrlImagem(product.imagem_principal);
  return source ? (
    <img className="admin-product-image" src={source} alt="" loading="lazy" />
  ) : (
    <span className="admin-product-image admin-product-image-empty" aria-hidden="true">
      Sem foto
    </span>
  );
}

function ProductStatus({ product }) {
  const active = Number(product.ativo) === 1;
  return (
    <span className={`admin-product-status ${active ? 'active' : 'inactive'}`}>
      {active ? 'Ativo' : 'Inativo'}
    </span>
  );
}

function ProductVariations({ product }) {
  if (!product.variacoes?.length) return null;
  return (
    <details className="admin-product-variations">
      <summary>
        <FiChevronDown aria-hidden="true" />
        Ver {product.variacoes.length} variaç{product.variacoes.length === 1 ? 'ão' : 'ões'}
      </summary>
      <div>
        {product.variacoes.map((variation) => (
          <p key={variation.id}>
            <span>{[variation.tamanho, variation.cor].filter(Boolean).join(' · ')}</span>
            <span>{money.format(Number(variation.preco || 0))}</span>
            <span>{Number(variation.estoque || 0)} em estoque</span>
          </p>
        ))}
      </div>
    </details>
  );
}

function ProductActions({ product, onEdit, onDelete }) {
  function remove() {
    if (window.confirm(`Excluir “${product.nome}”? O produto deixará de aparecer na loja.`)) {
      onDelete(product.id);
    }
  }

  return (
    <details className="admin-product-actions">
      <summary aria-label={`Ações de ${product.nome}`}>
        <FiMoreVertical aria-hidden="true" />
      </summary>
      <div>
        <button type="button" onClick={() => onEdit(product.id)}>
          <FiEdit2 aria-hidden="true" /> Editar
        </button>
        <button type="button" className="danger" onClick={remove}>
          <FiTrash2 aria-hidden="true" /> Excluir
        </button>
      </div>
    </details>
  );
}

function ProductCard({ product, onEdit, onDelete }) {
  return (
    <article className="admin-product-card">
      <div className="admin-product-card-heading">
        <ProductImage product={product} />
        <div>
          <span className="admin-product-id">#{product.id}</span>
          <h3>{product.nome}</h3>
          <p>{product.categoria_nome || 'Sem categoria'}</p>
          <ProductStatus product={product} />
        </div>
        <ProductActions product={product} onEdit={onEdit} onDelete={onDelete} />
      </div>
      <dl className="admin-product-metrics">
        <div><dt>Preço</dt><dd>{money.format(Number(product.preco || 0))}</dd></div>
        <div><dt>Estoque</dt><dd>{Number(product.estoque_total || 0)}</dd></div>
        <div><dt>Variações</dt><dd>{Number(product.variacoes_total || 0)}</dd></div>
      </dl>
      <ProductVariations product={product} />
      <button type="button" className="admin-product-edit-mobile" onClick={() => onEdit(product.id)}>
        <FiEdit2 aria-hidden="true" /> Editar produto
      </button>
    </article>
  );
}

export default function AdminProductsList({
  products,
  categories,
  filters,
  pagination,
  loading,
  error,
  onFiltersChange,
  onPageChange,
  onRetry,
  onNew,
  onEdit,
  onDelete,
}) {
  const update = (field, value) => onFiltersChange({ ...filters, [field]: value, page: 1 });

  return (
    <section className="admin-products-modern" aria-labelledby="admin-products-title">
      <header className="admin-products-heading">
        <div>
          <p>Catálogo</p>
          <h2 id="admin-products-title">Produtos cadastrados</h2>
        </div>
        <button type="button" className="admin-new-product" onClick={onNew}>
          <FiPlus aria-hidden="true" /> Novo produto
        </button>
      </header>

      <div className="admin-product-filters">
        <label className="admin-product-search">
          <span>Pesquisar</span>
          <input
            type="search"
            value={filters.busca}
            placeholder="Nome ou ID"
            onChange={(event) => update('busca', event.target.value)}
          />
        </label>
        <label>
          <span>Categoria</span>
          <select value={filters.categoria} onChange={(event) => update('categoria', event.target.value)}>
            <option value="">Todas</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.nome}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Status</span>
          <select value={filters.status} onChange={(event) => update('status', event.target.value)}>
            <option value="todos">Todos</option>
            <option value="ativos">Ativos</option>
            <option value="inativos">Inativos</option>
          </select>
        </label>
        <label>
          <span>Estoque</span>
          <select value={filters.estoque} onChange={(event) => update('estoque', event.target.value)}>
            <option value="todos">Todos</option>
            <option value="com_estoque">Com estoque</option>
            <option value="sem_estoque">Sem estoque</option>
          </select>
        </label>
        <label>
          <span>Ordenar</span>
          <select value={filters.ordenar} onChange={(event) => update('ordenar', event.target.value)}>
            <option value="nome">Nome</option>
            <option value="preco">Preço</option>
            <option value="estoque">Estoque</option>
          </select>
        </label>
        <label>
          <span>Direção</span>
          <select value={filters.direcao} onChange={(event) => update('direcao', event.target.value)}>
            <option value="asc">Crescente</option>
            <option value="desc">Decrescente</option>
          </select>
        </label>
      </div>

      <p className="admin-products-count" aria-live="polite">
        {loading ? 'Carregando produtos…' : `${pagination.total} produto${pagination.total === 1 ? '' : 's'} encontrado${pagination.total === 1 ? '' : 's'}`}
      </p>

      {error ? (
        <div className="admin-products-state" role="alert">
          <p>{error}</p>
          <button type="button" onClick={onRetry}>Tentar novamente</button>
        </div>
      ) : loading ? (
        <div className="admin-products-state" aria-busy="true">Carregando catálogo…</div>
      ) : products.length === 0 ? (
        <div className="admin-products-state">Nenhum produto encontrado com esses filtros.</div>
      ) : (
        <>
          <div className="admin-products-table-wrap">
            <table className="admin-products-table">
              <thead><tr><th>Produto</th><th>Categoria</th><th>Status</th><th>Preço</th><th>Estoque</th><th>Variações</th><th><span className="sr-only">Ações</span></th></tr></thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td><div className="admin-product-name"><ProductImage product={product} /><span><small>#{product.id}</small><strong>{product.nome}</strong></span></div><ProductVariations product={product} /></td>
                    <td>{product.categoria_nome || 'Sem categoria'}</td>
                    <td><ProductStatus product={product} /></td>
                    <td>{money.format(Number(product.preco || 0))}</td>
                    <td>{Number(product.estoque_total || 0)}</td>
                    <td>{Number(product.variacoes_total || 0)}</td>
                    <td><ProductActions product={product} onEdit={onEdit} onDelete={onDelete} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="admin-products-cards">
            {products.map((product) => <ProductCard key={product.id} product={product} onEdit={onEdit} onDelete={onDelete} />)}
          </div>
        </>
      )}

      {pagination.totalPages > 1 && (
        <nav className="admin-products-pagination" aria-label="Paginação de produtos">
          <button type="button" disabled={pagination.page <= 1 || loading} onClick={() => onPageChange(pagination.page - 1)}>Anterior</button>
          <span>Página {pagination.page} de {pagination.totalPages}</span>
          <button type="button" disabled={pagination.page >= pagination.totalPages || loading} onClick={() => onPageChange(pagination.page + 1)}>Próxima</button>
        </nav>
      )}
    </section>
  );
}
