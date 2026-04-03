import { useApp } from '../../contexts/AppContext'
import { checkSlotConditions, ruleToText } from '../../utils/conditionEngine'

export default function ConditionChecker({ slot, userProfile }) {
  const { conditions } = useApp()

  // 조건 없는 시간대
  if (!slot?.conditionIds?.length) {
    return (
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
        <span className="text-blue-400 text-xl mt-0.5">ℹ️</span>
        <div>
          <p className="text-sm font-semibold text-blue-800">누구나 예약 가능한 시간대입니다</p>
          <p className="text-xs text-blue-600 mt-0.5">별도 자격 조건 없이 바로 예약하실 수 있습니다.</p>
        </div>
      </div>
    )
  }

  const { passed, failed } = checkSlotConditions(slot.conditionIds, conditions, userProfile)
  const required = slot.conditionIds.map(id => conditions.find(c => c.id === id)).filter(Boolean)

  return (
    <div className="space-y-3">

      {/* ① 조건 안내 — 어떤 조건이 걸려있는지 */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-amber-500">⚠️</span>
          <h4 className="text-sm font-bold text-amber-800">이 시간대 예약 자격 조건</h4>
        </div>
        <div className="space-y-2">
          {required.map(cond => (
            <div key={cond.id} className="bg-white rounded-xl px-3 py-2.5 border border-amber-100">
              <p className="text-sm font-semibold text-gray-800">{cond.name}</p>
              {cond.description && (
                <p className="text-xs text-gray-500 mt-0.5">{cond.description}</p>
              )}
              <div className="mt-2 flex flex-wrap gap-1">
                {cond.rules.map((rule, i) => (
                  <span key={i} className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">
                    {ruleToText(rule)}
                  </span>
                ))}
              </div>
              {cond.rules.length > 1 && (
                <p className="text-xs text-gray-400 mt-1.5">
                  {cond.logic === 'AND'
                    ? '↑ 위 항목을 모두 충족해야 합니다'
                    : '↑ 위 항목 중 하나만 충족해도 됩니다'}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ② 내 자격 확인 결과 */}
      <div className={`rounded-xl border p-4 ${passed ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl">{passed ? '✅' : '❌'}</span>
          <p className={`text-sm font-bold ${passed ? 'text-green-800' : 'text-red-800'}`}>
            {passed ? '예약 자격이 확인되었습니다' : '예약 자격이 충족되지 않았습니다'}
          </p>
        </div>

        <div className="space-y-1.5">
          {required.map(cond => {
            const isFailed = failed.some(f => f.id === cond.id)
            return (
              <div
                key={cond.id}
                className={`flex items-center gap-2 text-sm px-2 py-1 rounded-lg ${
                  isFailed ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                }`}
              >
                <span className="font-bold shrink-0">{isFailed ? '✗' : '✓'}</span>
                <span className="font-medium">{cond.name}</span>
                {isFailed && <span className="text-xs opacity-80 ml-auto">조건 미충족</span>}
              </div>
            )
          })}
        </div>

        {!passed && (
          <p className="text-xs text-red-600 mt-3 bg-red-100 rounded-lg px-3 py-2 leading-relaxed">
            위 조건을 충족하지 못하면 이 시간대는 예약하실 수 없습니다.
            자격 조건을 다시 확인해주세요.
          </p>
        )}
      </div>

    </div>
  )
}
