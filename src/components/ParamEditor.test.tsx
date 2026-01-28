import { render, screen, fireEvent } from '@testing-library/react';
import { createRef } from 'react';
import { ParamEditor } from './ParamEditor';
import type { Param, Model, ParamEditorComponent } from './ParamEditor';

describe('ParamEditor', () => {
  const params: Param[] = [
    { id: 1, name: 'Назначение', type: 'string' },
    { id: 2, name: 'Длина', type: 'string' },
    { id: 3, name: 'Материал', type: 'string' },
  ];

  const initialModel: Model = {
    paramValues: [
      { paramId: 1, value: 'повседневное' },
      { paramId: 2, value: 'макси' },
    ],
    colors: [{ id: 1, name: 'черный' }],
  };

  const emptyModel: Model = { paramValues: [], colors: [] };

  it('отображает все поля на основе параметров, даже с пустой моделью', () => {
    render(<ParamEditor params={params} model={emptyModel} />);

    expect(screen.getByLabelText('Назначение')).toBeInTheDocument();
    expect(screen.getByLabelText('Длина')).toBeInTheDocument();
    expect(screen.getByLabelText('Материал')).toBeInTheDocument();
  });

  it('инициализирует значения из модели, с значениями по умолчанию для отсутствующих параметров', () => {
    render(<ParamEditor params={params} model={initialModel} />);

    const input1 = screen.getByLabelText('Назначение') as HTMLInputElement;
    const input2 = screen.getByLabelText('Длина') as HTMLInputElement;
    const input3 = screen.getByLabelText('Материал') as HTMLInputElement;

    expect(input1.value).toBe('повседневное');
    expect(input2.value).toBe('макси');
    expect(input3.value).toBe('');
  });

  it('getModel возвращает полную модель со всеми неизменёнными параметрами, включая значения по умолчанию и сохраняет цвета', () => {
    const ref = createRef<ParamEditorComponent>();
    render(<ParamEditor ref={ref} params={params} model={initialModel} />);

    const model = ref.current!.getModel();
    expect(model.paramValues).toEqual([
      { paramId: 1, value: 'повседневное' },
      { paramId: 2, value: 'макси' },
      { paramId: 3, value: '' },
    ]);
    expect(model.colors).toEqual([{ id: 1, name: 'черный' }]);
  });

  it('getModel обновляется после изменений, включает все параметры', () => {
    const ref = createRef<ParamEditorComponent>();
    render(<ParamEditor ref={ref} params={params} model={initialModel} />);

    const input1 = screen.getByLabelText('Назначение') as HTMLInputElement;
    const input3 = screen.getByLabelText('Материал') as HTMLInputElement;

    fireEvent.change(input1, { target: { value: 'новое назначение' } });
    fireEvent.change(input3, { target: { value: 'хлопок' } });

    const model = ref.current!.getModel();
    expect(model.paramValues).toEqual([
      { paramId: 1, value: 'новое назначение' },
      { paramId: 2, value: 'макси' },
      { paramId: 3, value: 'хлопок' },
    ]);
    expect(model.colors).toEqual([{ id: 1, name: 'черный' }]);
  });

  it('корректно обрабатывает неизвестные типы параметров (не отображает их)', () => {
    const badParams: Param[] = [
      { id: 1, name: 'Назначение', type: 'string' },
      // @ts-expect-error Force unknown type for test
      { id: 4, name: 'Неизвестный', type: 'unknown' },
    ];
    render(<ParamEditor params={badParams} model={emptyModel} />);

    expect(screen.getByLabelText('Назначение')).toBeInTheDocument();
    expect(screen.queryByLabelText('Неизвестный')).not.toBeInTheDocument();
  });

  it('обрабатывает пустые параметры и модель (поля не отображаются)', () => {
    const { container } = render(<ParamEditor params={[]} model={emptyModel} />);
    expect(container.querySelectorAll('.param-model__field')).toHaveLength(0);
  });

  it('обрабатывает повторяющиеся id параметров (отображает все, состояние общее)', () => {
    const dupParams: Param[] = [
      { id: 1, name: 'Назначение', type: 'string' },
      { id: 1, name: 'Дубликат', type: 'string' },
    ];
    const dupModel: Model = {
      paramValues: [{ paramId: 1, value: 'initial' }],
      colors: [],
    };
    render(<ParamEditor params={dupParams} model={dupModel} />);

    const inputs = screen.getAllByRole('textbox') as HTMLInputElement[];
    expect(inputs).toHaveLength(2);
    expect(inputs[0].value).toBe('initial');
    expect(inputs[1].value).toBe('initial');
  });
});