import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { Layout, Input, Button, Table, Modal, Form, message } from "antd";
import axios from "axios";

const { Header, Content } = Layout;

const API = import.meta.env.VITE_API_BASE || "http://localhost:8080";

type Task = {
  id?: string;
  name: string;
  owner: string;
  command: string;
  taskExecutions?: any[];
};

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [form] = Form.useForm();

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/tasks`);
      setTasks(res.data);
    } catch (e) {
      message.error("Failed to fetch tasks");
    }
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const onCreate = async (values: Task) => {
    try {
      await axios.put(`${API}/tasks`, values);
      message.success("Task created");
      setVisible(false);
      form.resetFields();
      fetchAll();
    } catch (e) {
      message.error("Failed to create task");
    }
  };

  const onDelete = async (id?: string) => {
    if (!id) return;
    await axios.delete(`${API}/tasks/${id}`);
    fetchAll();
  };

  const onSearch = async (val: string) => {
    if (!val) { fetchAll(); return; }
    try {
      const res = await axios.get(`${API}/tasks/search?name=${encodeURIComponent(val)}`);
      setTasks(res.data);
    } catch {
      message.error("No tasks found");
      setTasks([]);
    }
  };

  const onExecute = async (id?: string) => {
    if (!id) return;
    try {
      const res = await axios.put(`${API}/tasks/${id}/execute`);
      Modal.info({
        title: "Execution Output",
        content: <pre>{JSON.stringify(res.data, null, 2)}</pre>,
        width: 600
      });
      fetchAll();
    } catch {
      message.error("Execution failed");
    }
  };

  const columns = [
    { title: "Name", dataIndex: "name" },
    { title: "Owner", dataIndex: "owner" },
    { title: "Command", dataIndex: "command" },
    {
      title: "Actions",
      render: (_: any, record: Task) => (
        <>
          <Button onClick={() => onExecute(record.id)}>Run</Button>
          <Button danger onClick={() => onDelete(record.id)} style={{ marginLeft: 8 }}>Delete</Button>
        </>
      )
    }
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header><h1 style={{ color: "white" }}>Kaiburr Tasks</h1></Header>
      <Content style={{ padding: 20 }}>
        <div style={{ marginBottom: 12 }}>
          <Input.Search
            placeholder="Search by name"
            enterButton
            onSearch={onSearch}
            style={{ width: 400 }}
          />
          <Button type="primary" style={{ marginLeft: 12 }} onClick={() => setVisible(true)}>
            Create Task
          </Button>
        </div>
        <Table dataSource={tasks} columns={columns} rowKey="id" loading={loading} />

        <Modal
          title="Create Task"
          open={visible}
          onCancel={() => setVisible(false)}
          onOk={() => form.submit()}
        >
          <Form form={form} onFinish={onCreate} layout="vertical">
            <Form.Item name="id" label="ID"><Input /></Form.Item>
            <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="owner" label="Owner" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="command" label="Command" rules={[{ required: true }]}><Input /></Form.Item>
          </Form>
        </Modal>
      </Content>
    </Layout>
  );
}

// Mount app
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(<App />);
