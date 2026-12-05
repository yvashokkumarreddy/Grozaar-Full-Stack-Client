import ProductImportPanel from "../components/ProductImportPanel";

const DataImportPage = () => {
  return (
    <section className="mx-auto w-full max-w-5xl space-y-5">
      <header className="border-b border-slate-100 pb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Catalog</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">Product Data Import</h1>
        <p className="mt-1 text-sm text-slate-600">Upload products from a completed template workbook.</p>
      </header>
      <div className='rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5'>
        <ProductImportPanel />
      </div>
    </section>
  );
};

export default DataImportPage;