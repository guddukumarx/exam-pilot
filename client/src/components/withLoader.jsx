// client/src/components/withLoader.jsx
import React, { Suspense } from 'react';
import Loader from './Loader';

/**
 * Higher-Order Component that adds loading functionality
 * @param {React.Component} Component - Component to wrap with loader
 * @param {Object} loaderProps - Custom loader props
 * @param {string} loaderProps.size - Loader size (small, medium, large)
 * @param {string} loaderProps.message - Loading message
 * @param {string} loaderProps.variant - Loader variant (spinner, pulse, dots, progress)
 * @returns {React.Component} - Wrapped component with loader
 */
const withLoader = (Component, loaderProps = {}) => {
  const {
    size = 'medium',
    message = 'Loading...',
    variant = 'spinner',
    ...rest
  } = loaderProps;

  const WrappedComponent = (props) => (
    <Suspense
      fallback={
        <div className="min-h-[200px] flex items-center justify-center">
          <Loader
            size={size}
            message={message}
            variant={variant}
            {...rest}
          />
        </div>
      }
    >
      <Component {...props} />
    </Suspense>
  );

  // Set display name for debugging
  const componentName = Component.displayName || Component.name || 'Component';
  WrappedComponent.displayName = `withLoader(${componentName})`;

  return WrappedComponent;
};

/**
 * Page loader HOC for full page loading
 * @param {React.Component} Component - Component to wrap
 * @returns {React.Component} - Wrapped component with full page loader
 */
export const withPageLoader = (Component) => {
  const WrappedComponent = (props) => (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader
            size="large"
            message="Loading page..."
            variant="spinner"
          />
        </div>
      }
    >
      <Component {...props} />
    </Suspense>
  );

  const componentName = Component.displayName || Component.name || 'Component';
  WrappedComponent.displayName = `withPageLoader(${componentName})`;

  return WrappedComponent;
};

/**
 * Exam loader HOC for exam interface loading
 * @param {React.Component} Component - Component to wrap
 * @returns {React.Component} - Wrapped component with exam loader
 */
export const withExamLoader = (Component) => {
  const WrappedComponent = (props) => (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex items-center justify-center">
          <Loader
            size="large"
            message="Loading exam questions..."
            variant="pulse"
          />
        </div>
      }
    >
      <Component {...props} />
    </Suspense>
  );

  const componentName = Component.displayName || Component.name || 'Component';
  WrappedComponent.displayName = `withExamLoader(${componentName})`;

  return WrappedComponent;
};

/**
 * Dashboard loader HOC for dashboard loading
 * @param {React.Component} Component - Component to wrap
 * @returns {React.Component} - Wrapped component with dashboard loader
 */
export const withDashboardLoader = (Component) => {
  const WrappedComponent = (props) => (
    <Suspense
      fallback={
        <div className="min-h-[300px] flex items-center justify-center">
          <Loader
            size="medium"
            message="Loading dashboard..."
            variant="dots"
          />
        </div>
      }
    >
      <Component {...props} />
    </Suspense>
  );

  const componentName = Component.displayName || Component.name || 'Component';
  WrappedComponent.displayName = `withDashboardLoader(${componentName})`;

  return WrappedComponent;
};

/**
 * Create a custom loader HOC
 * @param {Object} customProps - Custom loader properties
 * @returns {Function} - HOC factory
 */
export const createLoader = (customProps) => (Component) => {
  const WrappedComponent = (props) => (
    <Suspense fallback={<Loader {...customProps} />}>
      <Component {...props} />
    </Suspense>
  );

  const componentName = Component.displayName || Component.name || 'Component';
  WrappedComponent.displayName = `withLoader(${componentName})`;

  return WrappedComponent;
};

/**
 * Lazy load component with built-in loader
 * @param {Function} importFn - Dynamic import function
 * @param {Object} loaderProps - Custom loader props
 * @returns {React.Component} - Lazy loaded component with loader
 */
export const lazyWithLoader = (importFn, loaderProps = {}) => {
  const LazyComponent = React.lazy(importFn);
  
  return (props) => (
    <Suspense fallback={<Loader {...loaderProps} />}>
      <LazyComponent {...props} />
    </Suspense>
  );
};

/**
 * Data fetching loader HOC
 * @param {React.Component} Component - Component to wrap
 * @param {Object} options - Options
 * @param {boolean} options.fullScreen - Use full screen loader
 * @returns {React.Component} - Wrapped component
 */
export const withDataLoader = (Component, options = {}) => {
  const { fullScreen = false } = options;
  
  const WrappedComponent = ({ isLoading, loadingMessage, ...props }) => {
    if (isLoading) {
      return fullScreen ? (
        <Loader
          fullScreen
          message={loadingMessage || 'Fetching data...'}
          variant="spinner"
        />
      ) : (
        <div className="min-h-[200px] flex items-center justify-center">
          <Loader
            size="medium"
            message={loadingMessage || 'Fetching data...'}
            variant="dots"
          />
        </div>
      );
    }
    
    return <Component {...props} />;
  };

  const componentName = Component.displayName || Component.name || 'Component';
  WrappedComponent.displayName = `withDataLoader(${componentName})`;

  return WrappedComponent;
};

/**
 * Button loader HOC for async actions
 * @param {React.Component} Component - Button component
 * @returns {React.Component} - Button with loading state
 */
export const withButtonLoader = (Component) => {
  const WrappedComponent = ({ isLoading, loadingText, children, ...props }) => {
    if (isLoading) {
      return (
        <Component {...props} disabled>
          <div className="flex items-center justify-center space-x-2">
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            <span>{loadingText || 'Loading...'}</span>
          </div>
        </Component>
      );
    }
    
    return <Component {...props}>{children}</Component>;
  };

  const componentName = Component.displayName || Component.name || 'Component';
  WrappedComponent.displayName = `withButtonLoader(${componentName})`;

  return WrappedComponent;
};

export default withLoader;