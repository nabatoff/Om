/**
 * «База знаний» для менеджеров: справочная страница по госзакупкам РК и OMarket (public/kb/omarket-knowledge-base.html).
 * Страница самодостаточная (свои стили, оглавление, поиск, схемы), поэтому показываем её как есть во встроенном окне —
 * дизайн и поведение остаются ровно такими, как в исходном HTML.
 */
export function KnowledgeBasePanel() {
  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      <iframe
        title="База знаний по госзакупкам РК и OMarket"
        src="/kb/omarket-knowledge-base.html?embed=1"
        className="block w-full border-0"
        style={{ height: 'calc(100vh - 170px)', minHeight: 560 }}
      />
    </div>
  );
}
