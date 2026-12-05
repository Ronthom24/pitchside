import ReactMarkdown from 'react-markdown'

export default function Prose({ children }: { children: string }) {
  return <div className="prose-ps"><ReactMarkdown>{children}</ReactMarkdown></div>
}
