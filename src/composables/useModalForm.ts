import { ref, computed } from 'vue'
import type { Component } from 'vue'
import { useModal } from '@/stores/use-modal'
import { useFormValidation } from './useFormValidation'
import type { ValidationRules } from './useFormValidation'

export interface ModalFormOptions<T extends Record<string, unknown>> {
  title: string
  size?: 'medium' | 'large' | 'extraLarge'
  component: Component
  initialValues: T
  validationRules?: Partial<Record<keyof T, ValidationRules>>
  onSave?: (values: T) => void | Promise<void>
  onCancel?: () => void
  submitText?: string
  cancelText?: string
  validateOnSubmit?: boolean
}

export function useModalForm<T extends Record<string, unknown>>(
  options: ModalFormOptions<T>
) {
  const modal = useModal()
  const loading = ref(false)
  const submitError = ref<string | null>(null)

  const {
    formState,
    formValues,
    formErrors,
    isFormValid,
    isFormDirty,
    setFieldValue,
    setFieldError,
    clearFieldError,
    validateAllFields,
    resetForm,
    getFieldProps,
    handleSubmit
  } = useFormValidation(
    options.initialValues,
    options.validationRules || {},
    {
      validateOnChange: true,
      validateOnBlur: true
    }
  )

  const canSubmit = computed(() => {
    return !loading.value && (options.validateOnSubmit !== false ? isFormValid.value : true)
  })

  async function save() {
    if (!canSubmit.value) return

    try {
      loading.value = true
      submitError.value = null

      const isValid = await handleSubmit(async (values) => {
        if (options.onSave) {
          await options.onSave(values)
        }
      })

      if (isValid) {
        close()
      }
    } catch (error) {
      submitError.value = error instanceof Error ? error.message : 'An error occurred'
    } finally {
      loading.value = false
    }
  }

  function cancel() {
    if (options.onCancel) {
      options.onCancel()
    } else {
      close()
    }
  }

  function close() {
    modal.close()
    resetForm()
    submitError.value = null
  }

  function open() {
    modal.open({
      title: options.title,
      size: options.size || 'large',
      component: options.component,
      props: {
        formState,
        formValues,
        formErrors,
        isFormValid,
        isFormDirty,
        loading,
        submitError,
        canSubmit,
        setFieldValue,
        setFieldError,
        clearFieldError,
        getFieldProps,
        onSave: save,
        onCancel: cancel,
        onClose: close,
        submitText: options.submitText || 'Save',
        cancelText: options.cancelText || 'Cancel'
      }
    })
  }

  return {
    // Form state
    formState,
    formValues,
    formErrors,
    isFormValid,
    isFormDirty,
    loading,
    submitError,
    canSubmit,

    // Form methods
    setFieldValue,
    setFieldError,
    clearFieldError,
    validateAllFields,
    resetForm,
    getFieldProps,

    // Modal methods
    open,
    close,
    save,
    cancel
  }
}

// Utility function to create edit form modals
export function useEditModal<T extends Record<string, unknown>>(
  component: Component,
  options: Omit<ModalFormOptions<T>, 'component'>
) {
  return useModalForm({
    component,
    ...options
  })
}

// Utility function to create confirmation modals
export function useConfirmModal(options: {
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void | Promise<void>
  onCancel?: () => void
}) {
  const modal = useModal()
  const loading = ref(false)

  async function confirm() {
    try {
      loading.value = true
      await options.onConfirm()
      modal.close()
    } catch (error) {
      console.error('Confirmation failed:', error)
    } finally {
      loading.value = false
    }
  }

  function cancel() {
    if (options.onCancel) {
      options.onCancel()
    } else {
      modal.close()
    }
  }

  function open() {
    modal.open({
      title: options.title,
      size: 'medium',
      component: null as Component, // Will use a generic confirm component
      props: {
        message: options.message,
        confirmText: options.confirmText || 'Confirm',
        cancelText: options.cancelText || 'Cancel',
        loading,
        onConfirm: confirm,
        onCancel: cancel
      }
    })
  }

  return {
    loading,
    open,
    confirm,
    cancel
  }
}