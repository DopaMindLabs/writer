import { useParams } from 'react-router-dom';
import { NotebookView } from './NotebookView';

export const WriterNotebookScreen = () => {
  const { spaceId, notebookId } = useParams();
  return <NotebookView key={JSON.stringify([spaceId, notebookId])} />;
};
