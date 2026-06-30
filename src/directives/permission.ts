import type { Directive, DirectiveBinding } from 'vue'
import { usePermissionStore } from '@/stores/permission'
import type { PermissionCode } from '@/types/permission'

function check(el: HTMLElement, binding: DirectiveBinding<PermissionCode | PermissionCode[]>) {
  const store = usePermissionStore()
  const { value, modifiers } = binding

  // mode: 'remove' 移除元素，默认 'hide' 隐藏元素
  const mode: 'hide' | 'remove' = modifiers.remove ? 'remove' : 'hide'

  let allowed = false
  if (Array.isArray(value)) {
    allowed = modifiers.all
      ? store.hasAllPermissions(value)
      : store.hasAnyPermission(value)
  } else {
    allowed = store.hasPermission(value)
  }

  if (!allowed) {
    if (mode === 'remove') {
      el.parentNode?.removeChild(el)
    } else {
      el.style.display = 'none'
    }
  }
}

export const vPermission: Directive<HTMLElement, PermissionCode | PermissionCode[]> = {
  mounted(el, binding) {
    check(el, binding)
  },
  updated(el, binding) {
    if (binding.value !== binding.oldValue) {
      check(el, binding)
    }
  },
}
