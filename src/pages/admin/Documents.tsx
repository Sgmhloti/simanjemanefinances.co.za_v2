import DocumentsViewer from "@/components/admin/DocumentsViewer";

const Documents = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 text-primary">Client Documents</h1>
        <p className="text-gray-400">View and manage all client documents</p>
      </div>
      
      <DocumentsViewer />
    </div>
  );
};

export default Documents;
