import Message from "./Message";

type MessageType = {
  role: string;
  content: string;
  plan?: string;
  research?: string;
  review?: string;
};

type Props = {
  messages: MessageType[];
};

export default function ChatWindow({ messages }: Props) {
  return (
    <div className="mb-6 flex flex-col gap-2">
      {messages.map((msg, index) => (
        <Message
          key={index}
          role={msg.role}
          content={msg.content}
          plan={msg.plan}
          research={msg.research}
          review={msg.review}
        />
      ))}
    </div>
  );
}