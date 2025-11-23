import React from 'react'

interface ErrorProps {
  statusCode?: number
}

function Error({ statusCode }: ErrorProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-8">
      <div className="text-center">
        <div className="bg-white rounded-2xl p-8 max-w-md shadow-lg">
          <i className="fas fa-exclamation-triangle text-4xl text-red-500 mb-4"></i>
          <h1 className="text-2xl font-bold text-slate-800 mb-3">
            {statusCode ? `Error ${statusCode}` : 'An error occurred'}
          </h1>
          <p className="text-slate-600 mb-6">
            {statusCode === 404 
              ? 'This page could not be found.' 
              : 'Something went wrong. Please try again.'}
          </p>
          <button
            onClick={() => window.location.href = '/'}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    </div>
  )
}

Error.getInitialProps = ({ res, err }: any) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404
  return { statusCode }
}

export default Error
