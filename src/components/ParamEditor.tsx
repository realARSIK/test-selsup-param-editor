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

type ParamRenderer = (param: Param, value: string, onChange: (value: string) => void, uniqueId: string) => React.JSX.Element;

export class ParamEditorComponent extends React.Component<Props, State> {
  private renderers: Record<string, ParamRenderer> = {
    string: (_param, value, onChange, uniqueId) => (
      <input
        id={uniqueId}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    ),
    // Для расширения: добавьте новые типы тут
    // number: (param, value, onChange, uniqueId) => <input id={uniqueId} type="number" value={value} onChange={(e) => onChange(e.target.value)} />,
    // select: (param, value, onChange, uniqueId) => <select id={uniqueId} value={value} onChange={(e) => onChange(e.target.value)}>{/* options... */}</select>,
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
        {this.props.params.map((param, index) => {
          const value = this.state.values[param.id] || '';

          const renderer = this.renderers[param.type];

          if (!renderer) return null;

          const uniqueId = `param-${param.id}-${index}`;

          return (
            <div key={uniqueId} className="param-model__field">
              <label htmlFor={uniqueId}>{param.name}</label>
              {renderer(param, value, (newValue) => this.handleChange(param.id, newValue), uniqueId)}
            </div>
          );
        })}
      </div>
    );
  }
}

export const ParamEditor = React.forwardRef<ParamEditorComponent, Props>((props, ref) => (
  <ParamEditorComponent {...props} ref={ref} />
));

export default ParamEditor;