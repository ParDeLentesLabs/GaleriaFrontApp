import { Link } from 'react-router-dom';

function Breadcrumb({ items }) {
  const safeItems = Array.isArray(items) ? items : [];

  return (
    <nav aria-label="breadcrumb" className="mb-4">
      <ol className="breadcrumb bg-white p-3 rounded shadow-sm">
        {safeItems.map((item, index) => (
          <li 
            key={index} 
            className={`breadcrumb-item ${index === safeItems.length - 1 ? 'active' : ''}`}
            aria-current={index === safeItems.length - 1 ? 'page' : undefined}
          >
            {index === safeItems.length - 1 ? (
              item.label
            ) : (
              <Link to={item.path} className="text-decoration-none">
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default Breadcrumb;
