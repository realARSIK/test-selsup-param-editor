import { useRef } from 'react';
import ParamEditor from './components/ParamEditor';
import type { Param, Model, ParamEditorComponent } from './components/ParamEditor';
import './App.css';


function App() {
  const editorRef = useRef<ParamEditorComponent>(null);

  const params: Param[] = [
    { id: 1, name: 'Назначение', type: 'string' },
    { id: 2, name: 'Длина', type: 'string' },
  ];

  const initialModel: Model = {
    paramValues: [
      { paramId: 1, value: 'повседневное' },
      { paramId: 2, value: 'макси' },
    ],
    colors: [],
  };

  const handleGetModel = () => {
    if (editorRef.current) {
      const model = editorRef.current.getModel();
      console.log('Current Model:', model);
    }
  };

  return (
    <div className="App">
      <h1>ParamEditor демо</h1>
      <ParamEditor ref={editorRef} params={params} model={initialModel} />
      <button onClick={handleGetModel}>Get Model</button>
    </div>
  );
}

export default App;