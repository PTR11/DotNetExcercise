import { JSX, useEffect, useState } from "react";
import {
    PhoneRegular,
    TabletRegular,
    SmartwatchRegular,
    SurfaceEarbudsRegular,
    DeviceMeetingRoomRegular,
    EditRegular,
    DeleteRegular,
    SaveRegular,
    ArrowUndoRegular
} from "@fluentui/react-icons";
import {
    TableBody,
    TableCell,
    TableRow,
    Table,
    TableHeader,
    TableHeaderCell,
    TableCellLayout, Badge,
    TableCellActions,
    Button,
    Image
} from "@fluentui/react-components";
import type { JSXElement } from "@fluentui/react-components";
import TimeAgo from 'javascript-time-ago';
import en from 'javascript-time-ago/locale/en';
import { Product, ProductStatus, getProductStatusColor, ProductType } from "./helper";

TimeAgo.addDefaultLocale(en)
const timeAgo = new TimeAgo('en-US')

const getProductIcon = (productType: ProductType): JSX.Element => {
    switch (productType) {
        case ProductType.Phone:
            return <PhoneRegular />;
        case ProductType.Tablet:
            return <TabletRegular />;
        case ProductType.Watch:
            return <SmartwatchRegular />;
        case ProductType.Earbuds:
            return <SurfaceEarbudsRegular />;
        default:
            return <DeviceMeetingRoomRegular />;
    }
};

const columns = [
    { columnKey: "product", label: "Product" },
    { columnKey: "type", label: "Type" },
    { columnKey: "status", label: "Status" },
    { columnKey: "description", label: "Description" },
    { columnKey: "created", label: "Created" },
    { columnKey: "modifiedDate", label: "Modified Date" },
    { columnKey: "lastUpdate", label: "Last Update" },
];

export const ComponentToEdit = (): JSXElement => {
    const URI = "http://localhost:5000/api/products";

    const [items, setItems] = useState<Product[]>([]);
    const [filter, setFilter] = useState("");
    const [editProduct, setEditProduct] = useState<Product | null>(null);
    const [isAdding, setIsAdding] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            const response = await fetch(URI);
            setItems(await response.json());
        };
        fetchData();
    }, []);

    const handleEdit = (product: Product) => {
        setEditProduct({ ...product });
    };

    const handleEditChange = (field: keyof Product, value: any) => {
        if (!editProduct) return;
        setEditProduct({ ...editProduct, [field]: value });
    };

    const handleSave = async () => {
        if (!editProduct) return;

        if(editProduct.id === Number.NEGATIVE_INFINITY) {
            editProduct.id = 0;
            const response = await fetch(`${URI}/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editProduct),
            });
            if(response.ok) {
                alert('Product added successfully.');
                const newProduct = await response.json();
                setItems(items.map(item => item.id === Number.NEGATIVE_INFINITY ? newProduct : item));
                setEditProduct(null);
                setIsAdding(false);
            }
        }else{
            const response = await fetch(`${URI}/${editProduct.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editProduct),
            });
            if (response.ok) {
                const updatedProduct = await response.json();
                setItems(items.map(item => item.id === updatedProduct.id ? updatedProduct : item));
                setEditProduct(null);
            } else {
                alert('Failed to save product.');
            }
        }
    };

    const handleDelete = async (id: number) => {
        if(isAdding){
            setItems(items.filter(item => item.id !== Number.NEGATIVE_INFINITY));
            setIsAdding(false);
            return;
        }
        const confirmed = window.confirm('Are you sure you want to delete this product?');
        if (confirmed) {
            const response = await fetch(`${URI}/${id}`, {
                method: 'DELETE',
            });
            if (response.ok) {
                setItems(items.filter(item => item.id !== id));
            } else {
               alert('Failed to delete product.');
            }
        }
    };

    const handleAddNewProduct = async () => {
        const newProduct: Product = {
            id: Number.NEGATIVE_INFINITY,
            name: 'New Product',
            productType: ProductType.Phone,
            description: "-",
            status: ProductStatus.InProgress,
            created: new Date(),
            lastUpdate: '',
        };

        setItems([...items, newProduct]);
        setIsAdding(true);
    };

    const filteredItems = items.filter(item => item.name.toLowerCase().includes(filter.toLowerCase()));

    return (
        <>
            <div style={{ position: 'relative', backgroundColor: "#f0f0f0", color: "#000", padding: 10, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <input
                    type="text"
                    placeholder="Filter by title..."
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', padding: 4, borderRadius: 4, border: "1px solid #ccc", width: 180 }}
                />
                <span style={{ fontWeight: "bold", fontSize: 18, zIndex: 1 }}>Products</span>
                <Image src="/logo192.png" alt="Logo" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', height: 32 }} />
            </div>
            <Table arial-label="Default table" style={{ minWidth: "510px"}} >
                <TableHeader>
                    <TableRow>
                        {columns.map((column) => (
                            <TableHeaderCell key={column.columnKey}>
                                {column.label}
                            </TableHeaderCell>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredItems.map((product: Product) => (
                        <TableRow key={product.id}>
                            <TableCell>
                                <TableCellLayout>
                                    {editProduct?.id === product.id ? (
                                        <input
                                            type="text"
                                            value={editProduct?.name ?? ''}
                                            onChange={e => handleEditChange('name', e.target.value)}
                                            style={{ width: '100%' }}
                                        />
                                    ) : (
                                        product.name
                                    )}
                                </TableCellLayout>
                                <TableCellActions>
                                    {editProduct?.id  === product.id ? (
                                        <div>
                                            <Button 
                                                appearance="subtle"
                                                aria-label="Save"
                                                onClick={handleSave}
                                                icon={<SaveRegular />}
                                            />
                                            <Button
                                                icon={<ArrowUndoRegular />}
                                                appearance="subtle"
                                                aria-label="Discard"
                                                onClick={() => {
                                                    setEditProduct(null);
                                                }}
                                            />
                                        </div>
                                        
                                    ) : (
                                        <div>
                                            <Button
                                            icon={<EditRegular />}
                                            appearance="subtle"
                                            aria-label="Edit"
                                            onClick={() => handleEdit(product)} />
                                            <Button
                                            icon={<DeleteRegular />}
                                            appearance="subtle"
                                            aria-label="Delete"
                                            onClick={() => handleDelete(product.id)} />
                                        </div>
                                    )}
                                    
                                </TableCellActions>
                            </TableCell>
                            <TableCell>
                                <TableCellLayout media={getProductIcon(product.productType)}  >
                                    {editProduct?.id  === product.id ? (
                                        <select
                                            value={editProduct?.productType ?? ''}
                                            onChange={e => handleEditChange('productType', Number(e.target.value))}
                                        >
                                            {Object.keys(ProductType)
                                                .filter(key => !isNaN(Number(key)))
                                                .map(key => (
                                                    <option key={key} value={key}>{ProductType[Number(key)]}</option>
                                                ))}
                                        </select>
                                    ) : (
                                        ""
                                    )}
                                </TableCellLayout>
                            </TableCell>
                            <TableCell>
                                <TableCellLayout>
                                    {editProduct?.id  === product.id ? (
                                        <select
                                            value={editProduct?.status ?? ''}
                                            onChange={e => handleEditChange('status', Number(e.target.value))}
                                        >
                                            {Object.keys(ProductStatus)
                                                .filter(key => !isNaN(Number(key)))
                                                .map(key => (
                                                    <option key={key} value={key}>{ProductStatus[Number(key)]}</option>
                                                ))}
                                        </select>
                                    ) : (
                                        <Badge role="img" title={ProductStatus[product.status]} aria-label="Active" appearance="filled" color={getProductStatusColor(product.status)} />
                                    )}
                                </TableCellLayout>
                            </TableCell>
                            <TableCell>
                                <TableCellLayout>
                                    {editProduct?.id  === product.id ? (
                                        <input
                                            type="text"
                                            value={editProduct?.description ?? ''}
                                            onChange={e => handleEditChange('description', e.target.value)}
                                            style={{ width: '100%' }}
                                        />
                                    ) : (
                                        product.description
                                    )}
                                </TableCellLayout>
                            </TableCell>
                            <TableCell>
                                <TableCellLayout>
                                    {
                                        isAdding && product.id === Number.NEGATIVE_INFINITY ? "-" : timeAgo.format(new Date(product.created))
                                    }
                                </TableCellLayout>
                            </TableCell>
                            <TableCell>
                                <TableCellLayout>
                                    {
                                        product.modifiedTime ? timeAgo.format(new Date(product.modifiedTime)) : "-"
                                    }
                                </TableCellLayout>
                            </TableCell>
                            <TableCell>
                                <TableCellLayout>
                                    {
                                        product.lastUpdate ? product.lastUpdate.split('\n').map((line, idx) => <div key={idx}>{line}</div>) : "-"
                                    }
                                </TableCellLayout>
                            </TableCell>
                        </TableRow>
                    ))}
                    <TableRow>
                            <TableCell colSpan={7} style={{ textAlign: "center" }}>
                                <Button appearance="subtle" onClick={() => handleAddNewProduct()} disabled={isAdding}>Add New Product</Button>
                            </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
            <footer style={{ width: '100%', textAlign: 'center', marginTop: 24, color: '#888', fontSize: 14 }}>
                {`Current date: ${new Date().toLocaleDateString()}`}
            </footer>
        </>
    );
};
