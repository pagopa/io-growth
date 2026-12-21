import { useGetSession } from '../../hooks';
import { PageLoader } from '../../components/PageLoader';

const Authorize = () => {
  useGetSession();

  return <PageLoader />;
};

export default Authorize;
