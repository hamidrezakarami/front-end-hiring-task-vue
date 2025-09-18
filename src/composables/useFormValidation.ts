import { computed, reactive } from 'vue'

export type ValidationRule<T = unknown> = (value: T) => boolean | string
export type ValidationRules<T = unknown> = ValidationRule<T> | ValidationRule<T>[]

export interface FieldState<T = unknown> {
  value: T
  error: string | null
  isDirty: boolean
  isValid: boolean
}

export interface FormValidationOptions {
  validateOnChange?: boolean
  validateOnBlur?: boolean
  resetOnSubmit?: boolean
}

export function useFormValidation<T extends Record<string, unknown>>(
  initialValues: T,
  rules: Partial<Record<keyof T, ValidationRules>>,
  options: FormValidationOptions = {}
) {
  const {
    validateOnChange = true,
    validateOnBlur = true,
    resetOnSubmit = false
  } = options

  // Initialize form state
  const formState = reactive<Record<keyof T, FieldState>>({} as Record<keyof T, FieldState>)

  Object.keys(initialValues).forEach(key => {
    const fieldKey = key as keyof T
    formState[fieldKey] = {
      value: initialValues[fieldKey],
      error: null,
      isDirty: false,
      isValid: true
    }
  })

  const isFormValid = computed(() =>
    Object.values(formState).every(field => field.isValid)
  )

  const isFormDirty = computed(() =>
    Object.values(formState).some(field => field.isDirty)
  )

  const formErrors = computed(() =>
    Object.keys(formState).reduce((acc, key) => {
      const field = formState[key as keyof T]
      if (field.error) {
        acc[key as keyof T] = field.error
      }
      return acc
    }, {} as Partial<Record<keyof T, string>>)
  )

  const formValues = computed(() =>
    Object.keys(formState).reduce((acc, key) => {
      acc[key as keyof T] = formState[key as keyof T].value
      return acc
    }, {} as T)
  )

  function validateField(fieldName: keyof T, value: unknown): string | null {
    const fieldRules = rules[fieldName]
    if (!fieldRules) return null

    const rulesToValidate = Array.isArray(fieldRules) ? fieldRules : [fieldRules]

    for (const rule of rulesToValidate) {
      const result = rule(value)
      if (typeof result === 'string') {
        return result // Error message
      }
      if (result === false) {
        return `${String(fieldName)} is invalid`
      }
    }

    return null
  }

  function setFieldValue<K extends keyof T>(fieldName: K, value: T[K], validate = validateOnChange) {
    const field = formState[fieldName]
    field.value = value
    field.isDirty = true

    if (validate) {
      field.error = validateField(fieldName, value)
      field.isValid = field.error === null
    }
  }

  function setFieldError(fieldName: keyof T, error: string | null) {
    const field = formState[fieldName]
    field.error = error
    field.isValid = error === null
  }

  function clearFieldError(fieldName: keyof T) {
    setFieldError(fieldName, null)
  }

  function validateAllFields(): boolean {
    let isValid = true

    Object.keys(formState).forEach(key => {
      const fieldKey = key as keyof T
      const field = formState[fieldKey]
      const error = validateField(fieldKey, field.value)

      field.error = error
      field.isValid = error === null

      if (error) {
        isValid = false
      }
    })

    return isValid
  }

  function resetForm() {
    Object.keys(formState).forEach(key => {
      const fieldKey = key as keyof T
      const field = formState[fieldKey]

      field.value = initialValues[fieldKey]
      field.error = null
      field.isDirty = false
      field.isValid = true
    })
  }

  function resetField(fieldName: keyof T) {
    const field = formState[fieldName]
    field.value = initialValues[fieldName]
    field.error = null
    field.isDirty = false
    field.isValid = true
  }

  function getFieldProps(fieldName: keyof T) {
    const field = formState[fieldName]

    return {
      modelValue: field.value,
      error: field.error,
      isValid: field.isValid,
      isDirty: field.isDirty,
      'onUpdate:modelValue': (value: T[keyof T]) => setFieldValue(fieldName, value),
      onBlur: validateOnBlur ? () => {
        field.error = validateField(fieldName, field.value)
        field.isValid = field.error === null
      } : undefined
    }
  }

  async function handleSubmit(callback: (values: T) => void | Promise<void>) {
    const isValid = validateAllFields()

    if (isValid) {
      await callback(formValues.value)

      if (resetOnSubmit) {
        resetForm()
      }
    }

    return isValid
  }

  return {
    formState,
    formValues,
    formErrors,
    isFormValid,
    isFormDirty,
    setFieldValue,
    setFieldError,
    clearFieldError,
    validateField,
    validateAllFields,
    resetForm,
    resetField,
    getFieldProps,
    handleSubmit
  }
}

// Common validation rules
export const validationRules = {
  required: (message = 'This field is required') => (value: unknown) => {
    if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
      return message
    }
    return true
  },

  minLength: (min: number, message?: string) => (value: string) => {
    if (typeof value !== 'string' || value.length < min) {
      return message || `Minimum length is ${min} characters`
    }
    return true
  },

  maxLength: (max: number, message?: string) => (value: string) => {
    if (typeof value === 'string' && value.length > max) {
      return message || `Maximum length is ${max} characters`
    }
    return true
  },

  email: (message = 'Please enter a valid email address') => (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (typeof value === 'string' && !emailRegex.test(value)) {
      return message
    }
    return true
  },

  numeric: (message = 'Please enter a valid number') => (value: unknown) => {
    if (isNaN(Number(value))) {
      return message
    }
    return true
  },

  min: (min: number, message?: string) => (value: number) => {
    if (Number(value) < min) {
      return message || `Minimum value is ${min}`
    }
    return true
  },

  max: (max: number, message?: string) => (value: number) => {
    if (Number(value) > max) {
      return message || `Maximum value is ${max}`
    }
    return true
  },

  unique: (existingValues: () => string[], message?: string) => (value: string) => {
    const trimmedValue = (value || '').trim()
    if (trimmedValue && existingValues().includes(trimmedValue)) {
      return message || 'This name already exists'
    }
    return true
  }
}