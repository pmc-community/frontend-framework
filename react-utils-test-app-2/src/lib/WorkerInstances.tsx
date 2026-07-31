import { Component, createRef } from 'react';

interface Props<T> {
    items: T[];
    getText: (item: T) => any;
    onSelect: (item: T | null) => void;
}

interface State<T> {
    selectedItem: T | null;
}

class WorkerInstances<T> extends Component<Props<T>, State<T>> {

    state: State<T> = {
        selectedItem: null
    };

    private containerRef = createRef<HTMLDivElement>();

    componentDidMount() {
        document.addEventListener('mousedown', this.handleDocumentClick);
    }

    componentWillUnmount() {
        document.removeEventListener('mousedown', this.handleDocumentClick);
    }

    handleDocumentClick = (event: MouseEvent) => {
        const target = event.target as HTMLElement;

        // Ignore clicks on any Data button
        if (target.closest('[data-worker-data-button]')) {
            return;
        }

        if (
            this.containerRef.current &&
            !this.containerRef.current.contains(target)
        ) {
            this.setState({ selectedItem: null });
            this.props.onSelect(null);
        }
    };

    handleClick = (item: T) => {
        this.setState({ selectedItem: item });
        this.props.onSelect(item);
    };

    render() {
        const { items, getText } = this.props;

        return (
            <div
                ref={this.containerRef}
                style={{
                    marginTop: '20px',
                    borderRadius: '5px',
                    maxHeight: '200px',
                    height: '200px',
                    overflowY: 'auto',
                    backgroundColor: '#000'
                }}
            >
                {items.map((item, index) => {
                    const selected = item === this.state.selectedItem;

                    return (
                        <div
                            key={index}
                            onClick={() => this.handleClick(item)}
                            style={{
                                padding: '0px',
                                cursor: 'pointer',
                                color: selected ? '#fff' : '#fff',
                                backgroundColor: selected ? '#b9b3ee5e' : 'transparent'
                            }}
                        >
                            {getText(item)}
                        </div>
                    );
                })}
            </div>
        );
    }
}

export default WorkerInstances;