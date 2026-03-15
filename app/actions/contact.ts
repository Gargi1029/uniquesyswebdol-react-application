'use server'

/**
 * React 19 Server Actions for contact form
 * Replaces manual fetch calls with modern server actions pattern
 */

import { writeJSONFile, readJSONFile } from '@/lib/api-helpers'
import { validateContactData } from '@/lib/validation-schemas'

export interface ContactFormState {
  success: boolean
  message: string
  errors?: Record<string, string>
}

/**
 * Submit contact form message
 * Used by ContactForm component with useActionState
 */
export async function submitContactForm(
  prevState: ContactFormState | null,
  formData: FormData
): Promise<ContactFormState> {
  try {
    // Extract form data
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const subject = formData.get('subject') as string
    const message = formData.get('message') as string

    // Basic validation
    const errors: Record<string, string> = {}
    
    if (!name || name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters'
    }
    
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address'
    }
    
    if (!subject || subject.trim().length < 3) {
      errors.subject = 'Subject must be at least 3 characters'
    }
    
    if (!message || message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters'
    }

    if (Object.keys(errors).length > 0) {
      return {
        success: false,
        message: 'Please fix the errors below',
        errors
      }
    }

    // In production, this would send an email or save to database
    // For now, we'll just log it
    console.log('Contact form submission:', {
      name,
      email,
      subject,
      message,
      timestamp: new Date().toISOString()
    })

    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 500))

    return {
      success: true,
      message: 'Thank you for your message! We\'ll get back to you soon.'
    }
  } catch (error) {
    console.error('Contact form error:', error)
    return {
      success: false,
      message: 'Failed to send message. Please try again or email us directly.'
    }
  }
}

/**
 * Update contact page data (admin only)
 */
export async function updateContactData(
  prevState: ContactFormState | null,
  formData: FormData
): Promise<ContactFormState> {
  try {
    // Extract and parse JSON data
    const dataJson = formData.get('data') as string
    const data = JSON.parse(dataJson)

    // Validate data
    if (!validateContactData(data)) {
      return {
        success: false,
        message: 'Invalid contact data structure'
      }
    }

    // Save to file
    await writeJSONFile('contact.json', data)

    return {
      success: true,
      message: 'Contact page updated successfully!'
    }
  } catch (error) {
    console.error('Update contact data error:', error)
    return {
      success: false,
      message: 'Failed to update contact page. Please try again.'
    }
  }
}

/**
 * Get contact page data
 */
export async function getContactData() {
  try {
    const data = await readJSONFile('contact.json')
    return data
  } catch (error) {
    console.error('Get contact data error:', error)
    throw new Error('Failed to load contact data')
  }
}
