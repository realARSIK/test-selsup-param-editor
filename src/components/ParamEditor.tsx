import React from 'react';

export interface Param {
  id: number;
  name: string;
  type: 'string';
}

export interface ParamValue {
  paramId: number;
  value: string;
}

export interface Color {
  id: number;
  name: string;
}

export interface Model {
  paramValues: ParamValue[];
  colors: Color[];
}

interface Props {
  params: Param[];
  model: Model;
}

interface State {
  values: Record<number, string>;
}

type ParamRenderer = (param: Param, value: string, onChange: (value: string) => void) => React.JSX.Element;

export class ParamEditorComponent extends React.Component<Props, State> {
  private renderers: Record<string, ParamRenderer> = {
    string: (param, value, onChange) => (
      <input
        id={`param-${param.id}`}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    ),
    // Для расширения: добавьте новые типы тут
    // number: (param, value, onChange) => <input type="number" value={value} onChange={(e) => onChange(e.target.value)} />,
    // select: (param, value, onChange) => <select value={value} onChange={(e) => onChange(e.target.value)}>{/* options... */}</select>,
  };

  constructor(props: Props) {
    super(props);

    const values: Record<number, string> = {};

    props.model.paramValues.forEach((pv) => {
      values[pv.paramId] = pv.value;
    });

    props.params.forEach((param) => {
      if (!(param.id in values)) {
        values[param.id] = '';
      }
    });

    this.state = { values };
  }

  private handleChange = (id: number, value: string) => {
    this.setState((prevState) => ({
      values: { ...prevState.values, [id]: value },
    }));
  };

  public getModel(): Model {
    const paramValues: ParamValue[] = Object.entries(this.state.values).map(([id, value]) => ({
      paramId: Number(id),
      value,
    }));
    return {
      paramValues,
      colors: this.props.model.colors,
    };
  }

  render() {
    return (
      <div className="param-model">
        {this.props.params.map((param) => {
          const value = this.state.values[param.id] || '';

          const renderer = this.renderers[param.type];

          if (!renderer) {
            console.warn(`Unknown param type: ${param.type}`);
            return null;
          }

          return (
            <div key={param.id} className="param-model__field">
              <label htmlFor={`param-${param.id}`}>{param.name}</label>
              {renderer(param, value, (newValue) => this.handleChange(param.id, newValue))}
            </div>
          );
        })}
      </div>
    );
  }
}

// Можно использовать React.forwardRef для передачи ref к классовому компоненту
export const ParamEditor = React.forwardRef<ParamEditorComponent, Props>((props, ref) => (
  <ParamEditorComponent {...props} ref={ref} />
));

export default ParamEditor;