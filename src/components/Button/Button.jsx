import React from 'react'
import { Button as MuiButton } from '@mui/material'
import LoadingButton from '@mui/lab/LoadingButton'

const Button = ({ 
  children, 
  variant = 'contained', 
  color = 'primary', 
  size = 'medium',
  loading = false,
  disabled = false,
  startIcon,
  endIcon,
  fullWidth = false,
  onClick,
  type = 'button',
  className,
  style
}) => {
  const buttonProps = {
    variant,
    color,
    size,
    disabled: disabled || loading,
    startIcon,
    endIcon,
    fullWidth,
    onClick,
    type,
    className,
    style,
  }

  if (loading) {
    return (
      <LoadingButton {...buttonProps} loading>
        {children}
      </LoadingButton>
    )
  }

  return (
    <MuiButton {...buttonProps}>
      {children}
    </MuiButton>
  )
}

export default Button