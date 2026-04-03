import { useState } from 'react'
import { useApp } from '../../contexts/AppContext'
import ConditionBuilder from '../../components/admin/ConditionBuilder'
import { ruleToText } from '../../utils/conditionEngine'

export default function AdminConditionsPage() {
  const { conditions, slots, addCondition, updateCondition, deleteCondition } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [editing,   setEditing]   = useState(null)

  const openAdd  = ()     => { setEditing(null); setShowModal(true) }
  const openEdit = (cond) => { setEditing(cond); setShowModal(true) }
  const close    = ()     => { setShowModal(false); setEditing(null) }

  const handleSave = (data) => {
    editing ? updateCondition(editing.id, data) : addCondition(data)
    close()
  }

  const handleDelete = (id) => {
    const usedIn = slots.filter(s => s.conditionIds?.includes(id)).length
    const msg = usedIn > 0
      ? `이 조건을 삭제하시겠습니까?\n현재 ${usedIn}개 예약 시간에 적용 중입니다.\n삭제하면 해당 시간의 조건에서도 제거됩니다.`
      : '이 조건을 삭제하시겠습니까?'
    if (window.confirm(msg)) deleteCondition(id)
  }

  const logicLabel = (logic) =>
    logic === 'AND' ? '아래 조건을 모두 충족해야 합니다' : '아래 조건 중 하나만 충족해도 됩니다'

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">참가 자격 조건 관리</h1>
          <p className="text-sm text-gray-400 mt-0.5">예약 시간마다 적용할 자격 조건을 만들고 관리합니다.</p>
        </div>
        <button
          onClick={openAdd}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
        >
          + 새 조건 만들기
        </button>
      </div>

      {/* 안내 배너 */}
      <div className="my-5 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700">
        💡 조건을 만든 후 <strong>예약 가능 시간 관리</strong>에서 각 시간대에 적용할 수 있습니다.
        조건이 없는 시간대는 누구나 예약 가능합니다.
      </div>

      <div className="space-y-3">
        {conditions.map(cond => {
          const usedCount = slots.filter(s => s.conditionIds?.includes(cond.id)).length
          return (
            <div key={cond.id} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  {/* 제목 + 배지 */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-gray-900">{cond.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      usedCount > 0
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-gray-100 text-gray-400'
                    }`}>
                      {usedCount > 0 ? `${usedCount}개 시간대에 적용 중` : '미사용'}
                    </span>
                  </div>

                  {cond.description && (
                    <p className="text-sm text-gray-500 mt-1">{cond.description}</p>
                  )}

                  {/* 조건 내용 */}
                  <div className="mt-3 bg-gray-50 rounded-xl p-3 space-y-2">
                    <p className="text-xs text-gray-500 font-medium">{logicLabel(cond.logic)}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {cond.rules.map((rule, i) => (
                        <span key={i} className="inline-flex items-center gap-1 text-xs bg-white border border-gray-200 text-gray-700 px-2.5 py-1 rounded-lg font-medium shadow-sm">
                          {ruleToText(rule)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 ml-4 shrink-0">
                  <button
                    onClick={() => openEdit(cond)}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
                  >
                    수정
                  </button>
                  <button
                    onClick={() => handleDelete(cond.id)}
                    className="text-sm font-medium text-red-400 hover:text-red-600 transition-colors"
                  >
                    삭제
                  </button>
                </div>
              </div>
            </div>
          )
        })}

        {conditions.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center text-gray-400 shadow-sm">
            <div className="text-5xl mb-3">🔒</div>
            <p className="text-sm font-medium text-gray-500">아직 만들어진 조건이 없습니다.</p>
            <p className="text-xs text-gray-400 mt-1">
              조건을 추가하면 특정 사용자만 예약할 수 있는 시간대를 설정할 수 있습니다.
            </p>
          </div>
        )}
      </div>

      {/* 조건 빌더 모달 */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-gray-900">
                {editing ? '조건 수정' : '새 조건 만들기'}
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                예약을 허용할 사용자 조건을 규칙으로 설정하세요.
              </p>
            </div>
            <ConditionBuilder
              initialCondition={editing}
              onSave={handleSave}
              onCancel={close}
            />
          </div>
        </div>
      )}
    </div>
  )
}
